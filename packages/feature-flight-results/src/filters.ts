import { stopsBucket, type FlightOffer, type StopsBucket } from './offers'

export type ResultFilters = {
  stops: StopsBucket[]
  airlines: string[]
}

export const NO_FILTERS: ResultFilters = { stops: [], airlines: [] }

export const hasActiveFilters = (filters: ResultFilters) => filters.stops.length > 0 || filters.airlines.length > 0

/** Un filtro vacío no restringe nada; dentro de un mismo filtro las opciones se suman (OR). */
export const applyFilters = (offers: readonly FlightOffer[], filters: ResultFilters): FlightOffer[] =>
  offers.filter(
    (offer) =>
      (filters.stops.length === 0 || filters.stops.includes(stopsBucket(offer))) &&
      (filters.airlines.length === 0 || filters.airlines.includes(offer.ownerAirline)),
  )

export const toggleValue = <Value extends string>(values: readonly Value[], value: Value): Value[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

export type StopsFacet = { bucket: StopsBucket; count: number; minAmountMinor: number | null }
export type AirlineFacet = { code: string; name: string; count: number; minAmountMinor: number }

const STOPS_ORDER: StopsBucket[] = ['direct', 'one', 'twoPlus']

/** Opciones de filtro con su precio mínimo (HU-023, HU-024). Se calculan sobre todos los resultados. */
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

  return {
    stops,
    airlines: [...airlines.values()].sort((a, b) => a.minAmountMinor - b.minAmountMinor),
  }
}
