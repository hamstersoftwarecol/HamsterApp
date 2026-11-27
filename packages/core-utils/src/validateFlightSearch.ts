import type { FlightSearchQuery } from '@hamsterapp/core-types'

export type FlightSearchError =
  | 'same_origin_destination'
  | 'date_in_past'
  | 'dates_out_of_order'
  | 'too_many_passengers'
  | 'more_infants_than_adults'
  | 'no_adults'
  | 'missing_legs'

const MAX_PASSENGERS = 9

/** Reglas de HU-001 y HU-006. `today` es la fecha local del usuario en formato YYYY-MM-DD. */
export const validateFlightSearch = (query: FlightSearchQuery, today: string): FlightSearchError[] => {
  const errors = new Set<FlightSearchError>()
  const { legs, passengers } = query

  const expectedLegs = query.tripType === 'round_trip' ? 2 : 1
  if (legs.length < expectedLegs) errors.add('missing_legs')

  legs.forEach((leg, index) => {
    if (leg.origin === leg.destination) errors.add('same_origin_destination')
    if (leg.date < today) errors.add('date_in_past')
    const previous = legs[index - 1]
    if (previous && leg.date < previous.date) errors.add('dates_out_of_order')
  })

  const total = passengers.adults + passengers.children + passengers.infants
  if (passengers.adults < 1) errors.add('no_adults')
  if (total > MAX_PASSENGERS) errors.add('too_many_passengers')
  if (passengers.infants > passengers.adults) errors.add('more_infants_than_adults')

  return [...errors]
}
