import { findNearestAirport, type Place } from '@hamsterapp/core-places'
import { MESSAGES } from '@hamsterapp/feature-flight-search'
import * as Location from 'expo-location'
import { useCallback, useEffect, useRef, useState } from 'react'

type LocateStatus = { state: 'idle' } | { state: 'locating' } | { state: 'error'; message: string }

const readPosition = async () =>
  (await Location.getLastKnownPositionAsync({ maxAge: 60 * 60_000 })) ??
  (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }))

/**
 * Aeropuerto más cercano con la ubicación del dispositivo (HU-003).
 * El permiso solo se pide al tocar "Usar mi ubicación"; si ya estaba concedido, se aplica al abrir.
 */
export const useNearestAirport = (onFound: (place: Place) => void, enabled: boolean) => {
  const [status, setStatus] = useState<LocateStatus>({ state: 'idle' })
  const onFoundRef = useRef(onFound)
  useEffect(() => {
    onFoundRef.current = onFound
  })

  const applyPosition = useCallback(async (silent: boolean) => {
    const position = await readPosition()
    const airport = findNearestAirport(position.coords)
    if (airport) {
      onFoundRef.current({ ...airport, type: 'airport' })
      setStatus({ state: 'idle' })
    } else if (!silent) {
      setStatus({ state: 'error', message: MESSAGES.noNearbyAirport })
    }
  }, [])

  const locate = useCallback(async () => {
    setStatus({ state: 'locating' })
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync()
      if (!granted) {
        setStatus({ state: 'error', message: MESSAGES.locationUnavailable })
        return
      }
      await applyPosition(false)
    } catch {
      setStatus({ state: 'error', message: MESSAGES.locationUnavailable })
    }
  }, [applyPosition])

  const enabledOnMount = useRef(enabled)
  useEffect(() => {
    if (!enabledOnMount.current) return
    Location.getForegroundPermissionsAsync()
      .then(({ granted }) => (granted ? applyPosition(true) : undefined))
      .catch(() => undefined)
  }, [applyPosition])

  return { status, locate }
}
