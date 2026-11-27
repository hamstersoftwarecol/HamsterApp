import type { CabinClass, FlightSearchQuery, Passengers } from '@hamsterapp/core-types'
import type { Place } from '@hamsterapp/core-places'
import { validateFlightSearch, type FlightSearchError } from '@hamsterapp/core-utils'
import { CABIN_LABELS, MESSAGES } from './consts/messages'

export type FormTripType = 'round_trip' | 'one_way'
export type PassengerKind = keyof Passengers

export type FlightSearchFormState = {
  tripType: FormTripType
  origin: Place | null
  destination: Place | null
  departureDate: string | null
  returnDate: string | null
  passengers: Passengers
  cabin: CabinClass
}

export type FlightSearchFormAction =
  | { type: 'setTripType'; tripType: FormTripType }
  | { type: 'setOrigin'; place: Place | null }
  | { type: 'setDestination'; place: Place | null }
  | { type: 'swap' }
  | { type: 'setDepartureDate'; date: string | null }
  | { type: 'setReturnDate'; date: string | null }
  | { type: 'changePassengers'; kind: PassengerKind; delta: 1 | -1 }
  | { type: 'setCabin'; cabin: CabinClass }
  | { type: 'load'; state: FlightSearchFormState }

export type FlightSearchField = 'origin' | 'destination' | 'departureDate' | 'returnDate' | 'passengers'
export type FlightSearchFormErrors = Partial<Record<FlightSearchField, string>>

export const MAX_PASSENGERS = 9

export const initialFlightSearchState: FlightSearchFormState = {
  tripType: 'round_trip',
  origin: null,
  destination: null,
  departureDate: null,
  returnDate: null,
  passengers: { adults: 1, children: 0, infants: 0 },
  cabin: 'economy',
}

const totalPassengers = ({ adults, children, infants }: Passengers) => adults + children + infants

/** Qué botones de +/− se pueden usar, para que la interfaz nunca permita un estado inválido (HU-006). */
export const passengerLimits = (passengers: Passengers) => {
  const full = totalPassengers(passengers) >= MAX_PASSENGERS
  return {
    adults: { canDecrement: passengers.adults > 1, canIncrement: !full },
    children: { canDecrement: passengers.children > 0, canIncrement: !full },
    infants: { canDecrement: passengers.infants > 0, canIncrement: !full && passengers.infants < passengers.adults },
  } satisfies Record<PassengerKind, { canDecrement: boolean; canIncrement: boolean }>
}

const changePassengers = (passengers: Passengers, kind: PassengerKind, delta: 1 | -1): Passengers => {
  const limits = passengerLimits(passengers)[kind]
  if ((delta === 1 && !limits.canIncrement) || (delta === -1 && !limits.canDecrement)) return passengers
  const next = { ...passengers, [kind]: passengers[kind] + delta }
  // Si bajan los adultos, los bebés en brazos bajan con ellos.
  return { ...next, infants: Math.min(next.infants, next.adults) }
}

export const flightSearchReducer = (
  state: FlightSearchFormState,
  action: FlightSearchFormAction,
): FlightSearchFormState => {
  switch (action.type) {
    case 'setTripType':
      return { ...state, tripType: action.tripType, returnDate: action.tripType === 'one_way' ? null : state.returnDate }
    case 'setOrigin':
      return { ...state, origin: action.place }
    case 'setDestination':
      return { ...state, destination: action.place }
    case 'swap':
      return { ...state, origin: state.destination, destination: state.origin }
    case 'setDepartureDate': {
      const keepReturn = !state.returnDate || !action.date || state.returnDate >= action.date
      return { ...state, departureDate: action.date, returnDate: keepReturn ? state.returnDate : null }
    }
    case 'setReturnDate':
      return { ...state, returnDate: action.date }
    case 'changePassengers':
      return { ...state, passengers: changePassengers(state.passengers, action.kind, action.delta) }
    case 'setCabin':
      return { ...state, cabin: action.cabin }
    case 'load':
      return action.state
  }
}

/** Convierte el formulario en una búsqueda. Devuelve null si falta algún dato obligatorio. */
export const toFlightSearchQuery = (state: FlightSearchFormState): FlightSearchQuery | null => {
  const { origin, destination, departureDate, returnDate, tripType } = state
  if (!origin || !destination || !departureDate) return null
  if (tripType === 'round_trip' && !returnDate) return null
  const outbound = { origin: origin.code, destination: destination.code, date: departureDate }
  return {
    tripType,
    legs: tripType === 'round_trip' && returnDate
      ? [outbound, { origin: destination.code, destination: origin.code, date: returnDate }]
      : [outbound],
    passengers: state.passengers,
    cabin: state.cabin,
  }
}

const ERROR_FIELD: Record<FlightSearchError, FlightSearchField> = {
  same_origin_destination: 'destination',
  date_in_past: 'departureDate',
  dates_out_of_order: 'returnDate',
  too_many_passengers: 'passengers',
  more_infants_than_adults: 'passengers',
  no_adults: 'passengers',
  missing_legs: 'returnDate',
}

const ERROR_MESSAGE: Record<FlightSearchError, string> = {
  same_origin_destination: MESSAGES.sameOriginDestination,
  date_in_past: MESSAGES.dateInPast,
  dates_out_of_order: MESSAGES.datesOutOfOrder,
  too_many_passengers: MESSAGES.tooManyPassengers,
  more_infants_than_adults: MESSAGES.moreInfantsThanAdults,
  no_adults: MESSAGES.noAdults,
  missing_legs: MESSAGES.returnRequired,
}

/** Errores por campo, en español, para mostrar junto a cada control (HU-001). */
export const validateFlightSearchForm = (state: FlightSearchFormState, today: string): FlightSearchFormErrors => {
  const errors: FlightSearchFormErrors = {}
  if (!state.origin) errors.origin = MESSAGES.originRequired
  if (!state.destination) errors.destination = MESSAGES.destinationRequired
  if (!state.departureDate) errors.departureDate = MESSAGES.departureRequired
  if (state.tripType === 'round_trip' && !state.returnDate) errors.returnDate = MESSAGES.returnRequired

  const query = toFlightSearchQuery(state)
  if (query) {
    for (const code of validateFlightSearch(query, today)) {
      const field = ERROR_FIELD[code]
      // La fecha pasada del regreso se reporta en el regreso, no en la salida.
      const target = code === 'date_in_past' && query.legs[0] && query.legs[0].date >= today ? 'returnDate' : field
      errors[target] ??= ERROR_MESSAGE[code]
    }
  }
  return errors
}

export const formatPassengerSummary = (passengers: Passengers, cabin: CabinClass): string => {
  const total = totalPassengers(passengers)
  return `${total} ${total === 1 ? 'pasajero' : 'pasajeros'}, ${CABIN_LABELS[cabin]}`
}

export const formatPlaceLabel = (place: Place): string =>
  place.type === 'city' ? `${place.cityName} · Todos los aeropuertos` : `${place.cityName} (${place.code})`
