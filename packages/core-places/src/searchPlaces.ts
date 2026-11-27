import { AIRPORTS, type Airport } from './airports'

export type AirportPlace = Airport & { type: 'airport' }

export type CityPlace = {
  type: 'city'
  code: string
  name: string
  cityName: string
  countryCode: string
  countryName: string
  airportCodes: string[]
}

export type Place = AirportPlace | CityPlace

const MIN_QUERY_LENGTH = 2
const DEFAULT_LIMIT = 8

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** Distancia de edición con tope: corta en cuanto supera `max`. */
const isWithinEditDistance = (a: string, b: string, max: number): boolean => {
  if (Math.abs(a.length - b.length) > max) return false
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      const value = Math.min((previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + cost)
      current.push(value)
      rowMin = Math.min(rowMin, value)
    }
    if (rowMin > max) return false
    previous = current
  }
  return (previous[b.length] ?? Infinity) <= max
}

/** Puntaje de coincidencia: más alto es mejor; 0 es sin coincidencia. */
const scoreAirport = (airport: Airport, query: string): number => {
  const code = airport.code.toLowerCase()
  const city = normalize(airport.cityName)
  const name = normalize(airport.name)
  const country = normalize(airport.countryName)

  if (code === query) return 100
  if (city === query) return 90
  if (city.startsWith(query)) return 80
  if (name.startsWith(query)) return 70
  if (city.split(/\s+/).some((word) => word.startsWith(query))) return 65
  if (name.includes(query)) return 60
  if (query.length >= 4 && isWithinEditDistance(query, city.slice(0, query.length + 1), 1)) return 50
  if (query.length >= 4 && isWithinEditDistance(query, city, 2)) return 45
  if (country.startsWith(query)) return 30
  return 0
}

const toCityPlace = (airports: Airport[]): CityPlace | undefined => {
  const [first] = airports
  if (!first?.cityGroup || airports.length < 2) return undefined
  return {
    type: 'city',
    code: first.cityGroup,
    name: 'Todos los aeropuertos',
    cityName: first.cityName,
    countryCode: first.countryCode,
    countryName: first.countryName,
    airportCodes: airports.map((airport) => airport.code),
  }
}

/** Búsqueda de HU-002: por ciudad, código IATA o nombre de aeropuerto, sin tildes y con tolerancia a un error. */
export const searchPlaces = (rawQuery: string, { limit = DEFAULT_LIMIT } = {}): Place[] => {
  const query = normalize(rawQuery)
  if (query.length < MIN_QUERY_LENGTH) return []

  const scored = AIRPORTS.map((airport) => ({ airport, score: scoreAirport(airport, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.airport.cityName.localeCompare(b.airport.cityName, 'es'))

  const results: Place[] = []
  const groupsAdded = new Set<string>()

  for (const { airport } of scored) {
    const group = airport.cityGroup
    if (group && !groupsAdded.has(group)) {
      groupsAdded.add(group)
      const city = toCityPlace(AIRPORTS.filter((candidate) => candidate.cityGroup === group))
      if (city) results.push(city)
    }
    results.push({ ...airport, type: 'airport' })
  }

  return results.slice(0, limit)
}

export const findPlaceByCode = (code: string): Place | undefined => {
  const upper = code.toUpperCase()
  const airport = AIRPORTS.find((candidate) => candidate.code === upper)
  if (airport) return { ...airport, type: 'airport' }
  return toCityPlace(AIRPORTS.filter((candidate) => candidate.cityGroup === upper))
}
