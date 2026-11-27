import { findPlaceByCode } from '@hamsterapp/core-places'
import { formatMoney } from '@hamsterapp/core-utils'
import type { TimeWindow } from './filters'
import type { FlightOffer, SortMode, StopsBucket } from './offers'

export const SORT_LABELS: Record<SortMode, string> = {
  best: 'Mejor',
  cheapest: 'Más barato',
  fastest: 'Más rápido',
}

export const STOPS_LABELS: Record<StopsBucket, string> = {
  direct: 'Directo',
  one: '1 escala',
  twoPlus: '2 o más escalas',
}

export const TIME_WINDOW_LABELS: Record<TimeWindow, { label: string; range: string }> = {
  earlyMorning: { label: 'Madrugada', range: '00:00 – 05:59' },
  morning: { label: 'Mañana', range: '06:00 – 11:59' },
  afternoon: { label: 'Tarde', range: '12:00 – 17:59' },
  evening: { label: 'Noche', range: '18:00 – 23:59' },
}

export const RESULTS_MESSAGES = {
  loadingTitle: 'Buscando los mejores vuelos',
  loadingSteps: ['Consultando aerolíneas…', 'Comparando tarifas…', 'Ordenando resultados…'],
  demoNotice: 'Datos de demostración: no son precios reales. Aparecen mientras no esté conectada la cuenta de Duffel.',
  emptyTitle: 'No encontramos vuelos para esta búsqueda',
  emptyHint: 'Prueba otras fechas, un aeropuerto cercano o menos escalas.',
  emptyFiltersTitle: 'Ningún vuelo coincide con los filtros',
  clearFilters: 'Quitar filtros',
  errorTitle: 'No pudimos traer los vuelos',
  retry: 'Intentar de nuevo',
  staleTitle: 'Los precios pueden haber cambiado',
  staleHint: 'Estos resultados tienen más de 15 minutos.',
  expiredTitle: 'Esta oferta ya venció',
  refresh: 'Actualizar',
  totalLabel: (passengers: number) => `Total ${passengers === 1 ? '1 pasajero' : `${passengers} pasajeros`}, impuestos incluidos`,
  fareOptions: (count: number) => (count === 1 ? '1 tarifa' : `${count} tarifas`),
  chooseFare: 'Elegir',
  resultsCount: (shown: number, total: number) =>
    shown === total ? `${total} ${total === 1 ? 'vuelo' : 'vuelos'}` : `${shown} de ${total} vuelos`,
} as const

/** "07:15" desde una hora local ISO sin zona. */
export const formatTime = (localIso: string) => localIso.slice(11, 16)

/** "1 h 5 min", "45 min", "2 h". */
export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

export const formatStops = (stops: number) => (stops === 0 ? 'Directo' : stops === 1 ? '1 escala' : `${stops} escalas`)

export const formatOfferPrice = (offer: Pick<FlightOffer, 'totalAmountMinor' | 'currency'>) =>
  formatMoney({ amountMinor: offer.totalAmountMinor, currency: offer.currency })

/** Nombre de ciudad para un código IATA, si está en el catálogo. */
export const cityName = (code: string) => {
  const place = findPlaceByCode(code)
  return place?.cityName ?? code
}

const STALE_AFTER_MS = 15 * 60_000

/** HU-031: resultados con más de 15 minutos. */
export const isStale = (searchedAt: string, now = Date.now()) => now - Date.parse(searchedAt) > STALE_AFTER_MS

/** HU-031: la oferta ya no se puede comprar. */
export const isExpired = (offer: Pick<FlightOffer, 'expiresAt'>, now = Date.now()) => Date.parse(offer.expiresAt) <= now
