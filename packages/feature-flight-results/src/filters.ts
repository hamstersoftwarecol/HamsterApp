import { stopsBucket, totalDuration, type FlightOffer, type StopsBucket } from './offers'

/** Franjas del día para filtrar por hora (HU-025). */
export type TimeWindow = 'earlyMorning' | 'morning' | 'afternoon' | 'evening'
export const TIME_WINDOWS: TimeWindow[] = ['earlyMorning', 'morning', 'afternoon', 'evening']

export type TimeFilters = {
  outboundDeparture: TimeWindow[]
  outboundArrival: TimeWindow[]
  returnDeparture: TimeWindow[]
}

export type ResultFilters = {
  stops: StopsBucket[]
  airlines: string[]
  times: TimeFilters
  /** Precio máximo (HU-026); null = sin límite. */
  maxPriceMinor: number | null
  /** Duración total máxima en minutos (HU-026); null = sin límite. */
  maxDurationMinutes: number | null
}

export const NO_FILTERS: ResultFilters = {
  stops: [],
  airlines: [],
  times: { outboundDeparture: [], outboundArrival: [], returnDeparture: [] },
  maxPriceMinor: null,
  maxDurationMinutes: null,
}

export const activeFilterCount = (filters: ResultFilters) =>
  filters.stops.length +
  filters.airlines.length +
  filters.times.outboundDeparture.length +
  filters.times.outboundArrival.length +
  filters.times.returnDeparture.length +
  (filters.maxPriceMinor === null ? 0 : 1) +
  (filters.maxDurationMinutes === null ? 0 : 1)

export const hasActiveFilters = (filters: ResultFilters) => activeFilterCount(filters) > 0

/** "07:15" → mañana. Madrugada 0–6, mañana 6–12, tarde 12–18, noche 18–24. */
export const timeWindowOf = (localIso: string): TimeWindow => {
  const hour = Number(localIso.slice(11, 13))
  if (hour < 6) return 'earlyMorning'
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

const matchesWindow = (windows: TimeWindow[], localIso: string | undefined) =>
  windows.length === 0 || (localIso !== undefined && windows.includes(timeWindowOf(localIso)))

const matchesTimes = (offer: FlightOffer, times: TimeFilters) => {
  const [outbound, inbound] = offer.itineraries
  return (
    matchesWindow(times.outboundDeparture, outbound?.segments[0]?.departureAt) &&
    matchesWindow(times.outboundArrival, outbound?.segments.at(-1)?.arrivalAt) &&
    (times.returnDeparture.length === 0 || matchesWindow(times.returnDeparture, inbound?.segments[0]?.departureAt))
  )
}

/** Un filtro vacío no restringe nada; dentro de un mismo filtro las opciones se suman (OR). */
export const applyFilters = (offers: readonly FlightOffer[], filters: ResultFilters): FlightOffer[] =>
  offers.filter(
    (offer) =>
      (filters.stops.length === 0 || filters.stops.includes(stopsBucket(offer))) &&
      (filters.airlines.length === 0 || filters.airlines.includes(offer.ownerAirline)) &&
      matchesTimes(offer, filters.times) &&
      (filters.maxPriceMinor === null || offer.totalAmountMinor <= filters.maxPriceMinor) &&
      (filters.maxDurationMinutes === null || totalDuration(offer) <= filters.maxDurationMinutes),
  )

export const toggleValue = <Value extends string>(values: readonly Value[], value: Value): Value[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

export type StopsFacet = { bucket: StopsBucket; count: number; minAmountMinor: number | null }
export type AirlineFacet = { code: string; name: string; count: number; minAmountMinor: number }
export type Range = { min: number; max: number }

const STOPS_ORDER: StopsBucket[] = ['direct', 'one', 'twoPlus']

/** Opciones de filtro (HU-023 a HU-026), calculadas sobre todos los resultados. */
export const buildFacets = (offers: readonly FlightOffer[]) => {
  const stops: StopsFacet[] = STOPS_ORDER.map((bucket) => {
    const matching = offers.filter((offer) => stopsBucket(offer) === bucket)
    return {
      bucket,
      count: matching.length,
      minAmountMinor: matching.length ? Math.min(...matching.map((offer) => offer.totalAmountMinor)) : null,
    }
  })

  const airlines = new Map<string, AirlineFacet>()
  for (const offer of offers) {
    const current = airlines.get(offer.ownerAirline)
    airlines.set(offer.ownerAirline, {
      code: offer.ownerAirline,
      name: offer.ownerAirlineName,
      count: (current?.count ?? 0) + 1,
      minAmountMinor: Math.min(current?.minAmountMinor ?? Infinity, offer.totalAmountMinor),
    })
  }

  const range = (values: number[]): Range | null => (values.length ? { min: Math.min(...values), max: Math.max(...values) } : null)

  return {
    stops,
    airlines: [...airlines.values()].sort((a, b) => a.minAmountMinor - b.minAmountMinor),
    price: range(offers.map((offer) => offer.totalAmountMinor)),
    duration: range(offers.map(totalDuration)),
    hasReturn: offers.some((offer) => offer.itineraries.length > 1),
  }
}
