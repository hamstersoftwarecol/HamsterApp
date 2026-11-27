export type CurrencyCode = 'COP' | 'USD' | 'MXN'

/** Monto en la unidad menor de la moneda (centavos). COP no usa decimales en pantalla, pero se guarda igual. */
export type Money = {
  amountMinor: number
  currency: CurrencyCode
}

export type IataCode = string

export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first'

export type Passengers = {
  adults: number
  children: number
  infants: number
}

export type TripType = 'round_trip' | 'one_way' | 'multi_city'

export type FlightLeg = {
  origin: IataCode
  destination: IataCode
  /** Fecha local de salida, formato YYYY-MM-DD. */
  date: string
}

export type FlightSearchQuery = {
  tripType: TripType
  legs: FlightLeg[]
  passengers: Passengers
  cabin: CabinClass
}
