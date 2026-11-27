import type { ApiFlightOffer } from '@hamsterapp/core-api-client'

export type FlightOffer = ApiFlightOffer
export type Itinerary = FlightOffer['itineraries'][number]
export type Segment = Itinerary['segments'][number]

export type SortMode = 'best' | 'cheapest' | 'fastest'
export type StopsBucket = 'direct' | 'one' | 'twoPlus'

const MINUTES_PER_DAY = 1440

/** Minutos entre dos horas locales ISO sin zona ("2027-01-08T07:15:00"). */
const minutesBetween = (fromLocal: string, toLocal: string) =>
  Math.round((Date.parse(`${toLocal}Z`) - Date.parse(`${fromLocal}Z`)) / 60_000)

export const itineraryDuration = (itinerary: Itinerary): number => {
  if (itinerary.durationMinutes !== null) return itinerary.durationMinutes
  const first = itinerary.segments[0]
  const last = itinerary.segments.at(-1)
  return first && last ? minutesBetween(first.departureAt, last.arrivalAt) : 0
}

export const totalDuration = (offer: FlightOffer) =>
  offer.itineraries.reduce((sum, itinerary) => sum + itineraryDuration(itinerary), 0)

export const stopsOf = (itinerary: Itinerary) => Math.max(0, itinerary.segments.length - 1)

/** Escalas de la oferta: las del tramo con más escalas (lo que filtra quien viaja). */
export const maxStops = (offer: FlightOffer) => Math.max(0, ...offer.itineraries.map(stopsOf))

export const stopsBucket = (offer: FlightOffer): StopsBucket => {
  const stops = maxStops(offer)
  return stops === 0 ? 'direct' : stops === 1 ? 'one' : 'twoPlus'
}

const normalize = (value: number, min: number, max: number) => (max === min ? 0 : (value - min) / (max - min))

/**
 * Puntaje de "Mejor" (HU-022): 60 % precio, 30 % duración y 10 % escalas,
 * cada criterio normalizado de 0 a 1 frente al resto de resultados. Menor es mejor.
 */
export const BEST_WEIGHTS = { price: 0.6, duration: 0.3, stops: 0.1 } as const

export const sortOffers = (offers: readonly FlightOffer[], mode: SortMode): FlightOffer[] => {
  const byPrice = (a: FlightOffer, b: FlightOffer) => a.totalAmountMinor - b.totalAmountMinor
  if (mode === 'cheapest') return [...offers].sort((a, b) => byPrice(a, b) || totalDuration(a) - totalDuration(b))
  if (mode === 'fastest') return [...offers].sort((a, b) => totalDuration(a) - totalDuration(b) || byPrice(a, b))

  const prices = offers.map((offer) => offer.totalAmountMinor)
  const durations = offers.map(totalDuration)
  const stops = offers.map(maxStops)
  const range = (values: number[]) => [Math.min(...values), Math.max(...values)] as const
  const [minPrice, maxPrice] = range(prices)
  const [minDuration, maxDuration] = range(durations)
  const [minStops, maxStopsValue] = range(stops)
  const score = (offer: FlightOffer) =>
    BEST_WEIGHTS.price * normalize(offer.totalAmountMinor, minPrice, maxPrice) +
    BEST_WEIGHTS.duration * normalize(totalDuration(offer), minDuration, maxDuration) +
    BEST_WEIGHTS.stops * normalize(maxStops(offer), minStops, maxStopsValue)
  return [...offers].sort((a, b) => score(a) - score(b) || byPrice(a, b))
}

/** Lo que muestra cada pestaña de orden: precio y duración de su primer resultado. */
export const sortSummaries = (offers: readonly FlightOffer[]) =>
  (['best', 'cheapest', 'fastest'] as const).map((mode) => {
    const top = sortOffers(offers, mode)[0]
    return { mode, top: top ? { amountMinor: top.totalAmountMinor, currency: top.currency, durationMinutes: totalDuration(top) } : null }
  })

export type Layover = {
  airport: string
  minutes: number
  changesAirport: boolean
  overnight: boolean
  isLong: boolean
}

const LONG_LAYOVER_MINUTES = 240

/** Escalas de un tramo con los avisos de HU-028: cambio de aeropuerto, escala larga y conexión nocturna. */
export const layoversOf = (itinerary: Itinerary): Layover[] =>
  itinerary.segments.slice(1).flatMap((next, index) => {
    const previous = itinerary.segments[index]
    if (!previous) return []
    const minutes = minutesBetween(previous.arrivalAt, next.departureAt)
    return [{
      airport: previous.destination,
      minutes,
      changesAirport: previous.destination !== next.origin,
      overnight: previous.arrivalAt.slice(0, 10) !== next.departureAt.slice(0, 10),
      isLong: minutes > LONG_LAYOVER_MINUTES,
    }]
  })

/** Días que pasan entre la salida y la llegada del tramo (para el "+1"). */
export const arrivalDayOffset = (itinerary: Itinerary): number => {
  const first = itinerary.segments[0]
  const last = itinerary.segments.at(-1)
  if (!first || !last) return 0
  return Math.round((Date.parse(`${last.arrivalAt.slice(0, 10)}T00:00:00Z`) - Date.parse(`${first.departureAt.slice(0, 10)}T00:00:00Z`)) / (MINUTES_PER_DAY * 60_000))
}
