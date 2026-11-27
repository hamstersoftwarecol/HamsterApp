import { AIRPORTS, type Airport } from './airports'

export type Coordinates = { latitude: number; longitude: number }

const EARTH_RADIUS_KM = 6371
const toRadians = (degrees: number) => (degrees * Math.PI) / 180

/** Distancia en km sobre la superficie de la Tierra (fórmula del haversine). */
export const distanceKm = (from: Coordinates, to: Coordinates): number => {
  const dLat = toRadians(to.latitude - from.latitude)
  const dLon = toRadians(to.longitude - from.longitude)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

/** Más lejos que esto no sugerimos nada: el usuario está fuera de la cobertura del catálogo. */
export const MAX_SUGGESTION_DISTANCE_KM = 300

/** Aeropuerto más cercano a la ubicación del usuario (HU-003), o undefined si ninguno está a menos de 300 km. */
export const findNearestAirport = (position: Coordinates, airports: readonly Airport[] = AIRPORTS): Airport | undefined => {
  let nearest: { airport: Airport; distance: number } | undefined
  for (const airport of airports) {
    const distance = distanceKm(position, airport)
    if (!nearest || distance < nearest.distance) nearest = { airport, distance }
  }
  return nearest && nearest.distance <= MAX_SUGGESTION_DISTANCE_KM ? nearest.airport : undefined
}
