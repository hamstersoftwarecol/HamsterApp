import type { CabinClass, FlightSearchQuery } from '@hamsterapp/core-types'

const CABINS: readonly CabinClass[] = ['economy', 'premium_economy', 'business', 'first']
const IATA = /^[A-Z]{3}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Búsqueda → parámetros de URL, para compartir y para la pantalla de resultados (HU-033). */
export const toSearchParams = (query: FlightSearchQuery): string => {
  const [outbound, inbound] = query.legs
  const params = new URLSearchParams()
  if (outbound) {
    params.set('desde', outbound.origin)
    params.set('hacia', outbound.destination)
    params.set('salida', outbound.date)
  }
  if (query.tripType === 'round_trip' && inbound) params.set('regreso', inbound.date)
  params.set('adultos', String(query.passengers.adults))
  if (query.passengers.children) params.set('ninos', String(query.passengers.children))
  if (query.passengers.infants) params.set('bebes', String(query.passengers.infants))
  if (query.cabin !== 'economy') params.set('cabina', query.cabin)
  return params.toString()
}

const toCount = (value: string | null, fallback: number) => {
  const number = Number(value ?? fallback)
  return Number.isInteger(number) && number >= 0 && number <= 9 ? number : fallback
}

/** Parámetros de URL → búsqueda. Devuelve null si la URL no describe una búsqueda válida en forma. */
export const fromSearchParams = (input: string | URLSearchParams): FlightSearchQuery | null => {
  const params = typeof input === 'string' ? new URLSearchParams(input) : input
  const origin = params.get('desde')?.toUpperCase() ?? ''
  const destination = params.get('hacia')?.toUpperCase() ?? ''
  const departure = params.get('salida') ?? ''
  const returnDate = params.get('regreso')
  if (!IATA.test(origin) || !IATA.test(destination) || !DATE.test(departure)) return null
  if (returnDate !== null && !DATE.test(returnDate)) return null

  const cabinParam = params.get('cabina') as CabinClass | null
  const outbound = { origin, destination, date: departure }
  return {
    tripType: returnDate ? 'round_trip' : 'one_way',
    legs: returnDate ? [outbound, { origin: destination, destination: origin, date: returnDate }] : [outbound],
    passengers: {
      adults: Math.max(1, toCount(params.get('adultos'), 1)),
      children: toCount(params.get('ninos'), 0),
      infants: toCount(params.get('bebes'), 0),
    },
    cabin: cabinParam && CABINS.includes(cabinParam) ? cabinParam : 'economy',
  }
}
