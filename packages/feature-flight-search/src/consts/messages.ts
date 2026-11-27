import type { CabinClass } from '@hamsterapp/core-types'

// Textos de la búsqueda de vuelos (TE-07). Un solo lugar para traducir o ajustar el tono.
export const MESSAGES = {
  originRequired: 'Elige desde dónde sales.',
  destinationRequired: 'Elige a dónde vas.',
  departureRequired: 'Elige la fecha de salida.',
  returnRequired: 'Elige la fecha de regreso o cambia a solo ida.',
  sameOriginDestination: 'El origen y el destino no pueden ser iguales.',
  dateInPast: 'La fecha no puede ser anterior a hoy.',
  datesOutOfOrder: 'El regreso debe ser el mismo día o después de la salida.',
  tooManyPassengers: 'Puedes buscar hasta 9 pasajeros por reserva.',
  moreInfantsThanAdults: 'Cada bebé debe viajar con un adulto.',
  noAdults: 'Se necesita al menos un adulto.',
  useMyLocation: 'Usar mi ubicación',
  locating: 'Buscando el aeropuerto más cercano…',
  locationUnavailable: 'No pudimos usar tu ubicación. Elige el aeropuerto de salida.',
  noNearbyAirport: 'No encontramos un aeropuerto cerca. Elige el de salida.',
} as const

export const CABIN_LABELS: Record<CabinClass, string> = {
  economy: 'Económica',
  premium_economy: 'Premium económica',
  business: 'Ejecutiva',
  first: 'Primera',
}

export const PASSENGER_LABELS = {
  adults: { title: 'Adultos', hint: '12 años o más' },
  children: { title: 'Niños', hint: 'De 2 a 11 años' },
  infants: { title: 'Bebés', hint: 'Menores de 2 años, en brazos' },
} as const
