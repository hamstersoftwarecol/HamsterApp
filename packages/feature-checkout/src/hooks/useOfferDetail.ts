'use client'

import { ApiError, type HamsterApiClient, type OfferDetail } from '@hamsterapp/core-api-client'
import { useCallback, useEffect, useMemo, useState } from 'react'

const NETWORK_ERROR = 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.'

export type OfferDetailState =
  | { status: 'loading' }
  | { status: 'success'; data: OfferDetail }
  | { status: 'gone'; message: string }
  | { status: 'error'; message: string }

type Settled = { key: string; state: Exclude<OfferDetailState, { status: 'loading' }> }

/** Confirma precio y disponibilidad con el proveedor al entrar al checkout (HU-300). */
export const useOfferDetail = (apiClient: HamsterApiClient, offerId: string) => {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)
  const key = useMemo(() => `${offerId}#${attempt}`, [offerId, attempt])

  useEffect(() => {
    const controller = new AbortController()
    apiClient
      .getOffer(offerId, controller.signal)
      .then((data) => setSettled({ key, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 410) setSettled({ key, state: { status: 'gone', message: error.message } })
        else setSettled({ key, state: { status: 'error', message: error instanceof ApiError ? error.message : NETWORK_ERROR } })
      })
    return () => controller.abort()
    // La clave ya incluye la oferta y el intento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, apiClient])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  const state: OfferDetailState = !settled || settled.key !== key ? { status: 'loading' } : settled.state
  return { state, retry }
}
