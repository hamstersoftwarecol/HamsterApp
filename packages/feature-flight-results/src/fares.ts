import { formatMoney } from '@hamsterapp/core-utils'
import type { FlightOffer } from './offers'

/** Un mismo vuelo (mismos tramos y horarios) con todas sus tarifas, de la más barata a la más cara (HU-029). */
export type FlightGroup = {
  key: string
  options: FlightOffer[]
  /** La opción que representa al grupo en la lista: la primera según el orden elegido. */
  lead: FlightOffer
}

/** Firma del vuelo: aerolínea, número de vuelo y hora de cada tramo. Ofertas con la misma firma son tarifas del mismo vuelo. */
export const flightSignature = (offer: FlightOffer) =>
  offer.itineraries
    .map((itinerary) => itinerary.segments.map((segment) => `${segment.marketingCarrier}${segment.flightNumber}@${segment.departureAt}`).join('+'))
    .join('|')

/** Agrupa las tarifas de cada vuelo y respeta el orden recibido: el grupo aparece donde aparece su primera tarifa. */
export const groupFareOptions = (sortedOffers: readonly FlightOffer[]): FlightGroup[] => {
  const groups = new Map<string, FlightOffer[]>()
  for (const offer of sortedOffers) {
    const key = flightSignature(offer)
    groups.set(key, [...(groups.get(key) ?? []), offer])
  }
  return [...groups.entries()].map(([key, options]) => ({
    key,
    lead: options[0]!,
    options: [...options].sort((a, b) => a.totalAmountMinor - b.totalAmountMinor),
  }))
}

type Condition = FlightOffer['conditions']['refundBeforeDeparture']

const describeCondition = (condition: Condition, noun: 'Cambios' | 'Reembolso') => {
  if (!condition) return { tone: 'unknown' as const, label: `${noun}: consulta las condiciones de la aerolínea` }
  if (!condition.allowed) return { tone: 'no' as const, label: noun === 'Cambios' ? 'No permite cambios' : 'No reembolsable' }
  if (!condition.penaltyMinor) return { tone: 'yes' as const, label: noun === 'Cambios' ? 'Cambios sin cargo' : 'Reembolso sin cargo' }
  const penalty = formatMoney({ amountMinor: condition.penaltyMinor, currency: condition.penaltyCurrency ?? 'USD' })
  return { tone: 'partial' as const, label: `${noun} con cargo de ${penalty}` }
}

const describeBags = (count: number | null, singular: string, plural: string, none: string) => {
  if (count === null) return { tone: 'unknown' as const, label: `${plural}: consulta con la aerolínea` }
  if (count === 0) return { tone: 'no' as const, label: none }
  return { tone: 'yes' as const, label: count === 1 ? `1 ${singular}` : `${count} ${plural.toLowerCase()}` }
}

export type FareFeature = { tone: 'yes' | 'partial' | 'no' | 'unknown'; label: string }

/** Lo que incluye una tarifa, en lenguaje de viajero (HU-029). Se toma la ida como referencia del equipaje. */
export const describeFare = (offer: FlightOffer) => {
  const outbound = offer.itineraries[0]
  const baggage = outbound?.baggage ?? { carryOn: null, checked: null }
  const features: FareFeature[] = [
    describeBags(baggage.carryOn, 'equipaje de mano', 'Equipaje de mano', 'Sin equipaje de mano'),
    describeBags(baggage.checked, 'maleta de bodega', 'Maletas de bodega', 'Sin maleta de bodega'),
    describeCondition(offer.conditions.changeBeforeDeparture, 'Cambios'),
    describeCondition(offer.conditions.refundBeforeDeparture, 'Reembolso'),
  ]
  return { name: outbound?.fareBrandName ?? 'Tarifa', features }
}
