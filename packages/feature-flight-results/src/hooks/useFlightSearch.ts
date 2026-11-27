'use client'

import { ApiError, type FlightSearchBody, type FlightSearchResult, type HamsterApiClient } from '@hamsterapp/core-api-client'
import { useCallback, useEffect, useMemo, useState } from 'react'

const NETWORK_ERROR = 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.'

type Settled = { key: string } & ({ ok: true; data: FlightSearchResult } | { ok: false; message: string; status: number | null })

export type FlightSearchState =
  | { status: 'loading' }
  | { status: 'success'; data: FlightSearchResult }
  | { status: 'error'; message: string; httpStatus: number | null }

/**
 * Busca vuelos en la API (HU-020, HU-021, HU-032). El estado de carga se deriva de la clave de la búsqueda,
 * así una búsqueda nueva o un reintento muestran la carga sin estados intermedios. Sirve en web y en móvil.
 */
export const useFlightSearch = (apiClient: HamsterApiClient, query: FlightSearchBody) => {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled | null>(null)
  const key = useMemo(() => `${JSON.stringify(query)}#${attempt}`, [query, attempt])

  useEffect(() => {
    const controller = new AbortController()
    apiClient
      .searchFlights(query, controller.signal)
      .then((data) => setSettled({ key, ok: true, data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setSettled(
          error instanceof ApiError
            ? { key, ok: false, message: error.message, status: error.status }
            : { key, ok: false, message: NETWORK_ERROR, status: null },
        )
      })
    return () => controller.abort()
    // La clave ya incluye la búsqueda y el intento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, apiClient])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  const state: FlightSearchState =
    !settled || settled.key !== key
      ? { status: 'loading' }
      : settled.ok
        ? { status: 'success', data: settled.data }
        : { status: 'error', message: settled.message, httpStatus: settled.status }

  return { state, retry }
}
