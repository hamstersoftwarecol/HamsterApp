'use client'

import { ApiError, type CreateOrderBody, type HamsterApiClient, type Order } from '@hamsterapp/core-api-client'
import { useCallback, useEffect, useState } from 'react'
import { isOrderPending } from '../orders'

const NETWORK_ERROR = 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.'
const POLL_INTERVAL_MS = 3000
/** Después de 10 minutos se deja de consultar; el viajero puede recargar o esperar el correo. */
const MAX_POLLS = 200

const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : NETWORK_ERROR)

/** Crea la orden (TE-22). Devuelve la orden o null si falló, y deja el mensaje en `error`. */
export const usePlaceOrder = (apiClient: HamsterApiClient) => {
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<{ message: string; offerGone: boolean } | null>(null)

  const place = useCallback(
    async (body: CreateOrderBody): Promise<Order | null> => {
      setPlacing(true)
      setError(null)
      try {
        return await apiClient.createOrder(body)
      } catch (caught) {
        setError({ message: messageOf(caught), offerGone: caught instanceof ApiError && caught.status === 410 })
        return null
      } finally {
        setPlacing(false)
      }
    },
    [apiClient],
  )

  return { place, placing, error }
}

export type OrderState = { status: 'loading' } | { status: 'success'; order: Order } | { status: 'error'; message: string; notFound: boolean }

/**
 * Estado de la orden para la confirmación (HU-305). La primera consulta lleva el id de la transacción de Wompi
 * para conciliar el pago; luego consulta cada 3 s mientras el resultado pueda cambiar.
 */
export const useOrderStatus = (apiClient: HamsterApiClient, reference: string, transactionId?: string) => {
  const [state, setState] = useState<OrderState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let polls = 0

    const load = async () => {
      try {
        const order = await apiClient.getOrder(reference, polls === 0 ? transactionId : undefined, controller.signal)
        setState({ status: 'success', order })
        polls += 1
        if (isOrderPending(order.status) && polls < MAX_POLLS) timer = setTimeout(load, POLL_INTERVAL_MS)
      } catch (error) {
        if (controller.signal.aborted) return
        setState({ status: 'error', message: messageOf(error), notFound: error instanceof ApiError && error.status === 404 })
      }
    }
    void load()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [apiClient, reference, transactionId])

  return state
}
