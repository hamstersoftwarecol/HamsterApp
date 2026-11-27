import type { IataCode, Money } from './search'

export type FlightSegment = {
  marketingCarrier: string
  flightNumber: string
  origin: IataCode
  destination: IataCode
  /** ISO 8601 con zona horaria del aeropuerto. */
  departureAt: string
  arrivalAt: string
  aircraft?: string
}

export type Itinerary = {
  segments: FlightSegment[]
  durationMinutes: number
}

/** Precio de un proveedor para un mismo itinerario. Lo que el usuario compara en HU-029. */
export type ProviderPrice = {
  providerId: string
  providerName: string
  /** Precio total por persona con impuestos y tasas (HU-020). */
  totalPerPerson: Money
  /** Enlace de salida al proveedor; el backend lo envuelve con el ID de clic (HU-030, HU-220). */
  deepLink: string
  /** Cuándo obtuvo el precio el proveedor; sirve para avisar de precios viejos (HU-031). */
  priceObservedAt: string
  isCachedPrice: boolean
}

export type FlightOffer = {
  id: string
  itineraries: Itinerary[]
  prices: ProviderPrice[]
  baggage?: { carryOnIncluded?: boolean; checkedBagsIncluded?: number }
}
