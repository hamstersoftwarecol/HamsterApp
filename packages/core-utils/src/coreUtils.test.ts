import { describe, expect, it } from 'vitest'
import type { FlightSearchQuery } from '@hamsterapp/core-types'
import { formatMoney } from './money'
import { validateFlightSearch } from './validateFlightSearch'

const roundTrip = (overrides: Partial<FlightSearchQuery> = {}): FlightSearchQuery => ({
  tripType: 'round_trip',
  legs: [
    { origin: 'BOG', destination: 'MDE', date: '2026-12-15' },
    { origin: 'MDE', destination: 'BOG', date: '2026-12-20' },
  ],
  passengers: { adults: 1, children: 0, infants: 0 },
  cabin: 'economy',
  ...overrides,
})

describe('formatMoney', () => {
  it('muestra COP sin decimales y con separador de miles', () => {
    const text = formatMoney({ amountMinor: 45_990_000, currency: 'COP' })
    expect(text.replace(/\s/g, ' ')).toBe('$ 459.900')
  })

  it('muestra USD con dos decimales', () => {
    expect(formatMoney({ amountMinor: 12_345, currency: 'USD' }, 'en-US')).toBe('$123.45')
  })
})

describe('validateFlightSearch', () => {
  const today = '2026-11-26'

  it('acepta una búsqueda válida', () => {
    expect(validateFlightSearch(roundTrip(), today)).toEqual([])
  })

  it('rechaza origen igual a destino', () => {
    const query = roundTrip({ legs: [{ origin: 'BOG', destination: 'BOG', date: '2026-12-15' }, { origin: 'BOG', destination: 'BOG', date: '2026-12-20' }] })
    expect(validateFlightSearch(query, today)).toContain('same_origin_destination')
  })

  it('rechaza fechas pasadas y vuelta antes de la ida', () => {
    const query = roundTrip({ legs: [{ origin: 'BOG', destination: 'MDE', date: '2026-11-20' }, { origin: 'MDE', destination: 'BOG', date: '2026-11-10' }] })
    expect(validateFlightSearch(query, today)).toEqual(expect.arrayContaining(['date_in_past', 'dates_out_of_order']))
  })

  it('limita a 9 pasajeros y no más bebés que adultos', () => {
    const query = roundTrip({ passengers: { adults: 2, children: 5, infants: 3 } })
    expect(validateFlightSearch(query, today)).toEqual(expect.arrayContaining(['too_many_passengers', 'more_infants_than_adults']))
  })

  it('exige el tramo de vuelta en ida y vuelta', () => {
    const query = roundTrip({ legs: [{ origin: 'BOG', destination: 'MDE', date: '2026-12-15' }] })
    expect(validateFlightSearch(query, today)).toContain('missing_legs')
  })
})
