import { findPlaceByCode, type Place } from '@hamsterapp/core-places'
import { describe, expect, it } from 'vitest'
import {
  flightSearchReducer,
  formatPassengerSummary,
  formatPlaceLabel,
  initialFlightSearchState,
  passengerLimits,
  toFlightSearchQuery,
  validateFlightSearchForm,
  type FlightSearchFormState,
} from './flightSearchForm'
import { stateFromRecentSearch } from './hooks/useFlightSearchForm'
import { MAX_RECENT_SEARCHES, addRecentSearch, parseRecentSearches, type RecentSearch } from './recentSearches'
import { fromSearchParams, toSearchParams } from './searchParams'

const place = (code: string): Place => {
  const found = findPlaceByCode(code)
  if (!found) throw new Error(`Sin lugar ${code}`)
  return found
}

const TODAY = '2026-11-27'
const filled: FlightSearchFormState = {
  ...initialFlightSearchState,
  origin: place('CLO'),
  destination: place('CTG'),
  departureDate: '2027-01-08',
  returnDate: '2027-01-12',
}

describe('flightSearchReducer', () => {
  it('intercambia origen y destino (HU-011)', () => {
    const next = flightSearchReducer(filled, { type: 'swap' })
    expect(next.origin?.code).toBe('CTG')
    expect(next.destination?.code).toBe('CLO')
  })

  it('borra el regreso al pasar a solo ida (HU-004)', () => {
    expect(flightSearchReducer(filled, { type: 'setTripType', tripType: 'one_way' }).returnDate).toBeNull()
  })

  it('borra el regreso si la nueva salida es posterior', () => {
    expect(flightSearchReducer(filled, { type: 'setDepartureDate', date: '2027-01-20' }).returnDate).toBeNull()
    expect(flightSearchReducer(filled, { type: 'setDepartureDate', date: '2027-01-10' }).returnDate).toBe('2027-01-12')
  })

  it('no deja quitar el último adulto', () => {
    const next = flightSearchReducer(filled, { type: 'changePassengers', kind: 'adults', delta: -1 })
    expect(next.passengers.adults).toBe(1)
  })

  it('limita los bebés a la cantidad de adultos (HU-006)', () => {
    let state = flightSearchReducer(filled, { type: 'changePassengers', kind: 'infants', delta: 1 })
    state = flightSearchReducer(state, { type: 'changePassengers', kind: 'infants', delta: 1 })
    expect(state.passengers.infants).toBe(1)
  })

  it('reduce los bebés cuando bajan los adultos', () => {
    let state = flightSearchReducer(filled, { type: 'changePassengers', kind: 'adults', delta: 1 })
    state = flightSearchReducer(state, { type: 'changePassengers', kind: 'infants', delta: 1 })
    state = flightSearchReducer(state, { type: 'changePassengers', kind: 'infants', delta: 1 })
    state = flightSearchReducer(state, { type: 'changePassengers', kind: 'adults', delta: -1 })
    expect(state.passengers).toEqual({ adults: 1, children: 0, infants: 1 })
  })

  it('no supera 9 pasajeros', () => {
    let state = filled
    for (let i = 0; i < 12; i++) state = flightSearchReducer(state, { type: 'changePassengers', kind: 'children', delta: 1 })
    expect(state.passengers.adults + state.passengers.children).toBe(9)
    expect(passengerLimits(state.passengers).adults.canIncrement).toBe(false)
  })
})

describe('validateFlightSearchForm (HU-001)', () => {
  it('acepta un formulario completo', () => {
    expect(validateFlightSearchForm(filled, TODAY)).toEqual({})
  })

  it('pide los campos que faltan', () => {
    expect(Object.keys(validateFlightSearchForm(initialFlightSearchState, TODAY)).sort()).toEqual(
      ['departureDate', 'destination', 'origin', 'returnDate'],
    )
  })

  it('no exige regreso en solo ida', () => {
    const oneWay = { ...filled, tripType: 'one_way' as const, returnDate: null }
    expect(validateFlightSearchForm(oneWay, TODAY)).toEqual({})
  })

  it('marca en el destino cuando es igual al origen', () => {
    const same = { ...filled, destination: place('CLO') }
    expect(validateFlightSearchForm(same, TODAY).destination).toMatch(/no pueden ser iguales/)
  })

  it('marca la salida en el pasado', () => {
    const past = { ...filled, departureDate: '2026-11-01' }
    expect(validateFlightSearchForm(past, TODAY).departureDate).toMatch(/anterior a hoy/)
  })

  it('marca el regreso antes de la salida', () => {
    const outOfOrder = { ...filled, returnDate: '2027-01-02' }
    expect(validateFlightSearchForm(outOfOrder, TODAY).returnDate).toMatch(/después de la salida/)
  })
})

describe('toFlightSearchQuery', () => {
  it('arma ida y vuelta con el tramo de regreso invertido', () => {
    expect(toFlightSearchQuery(filled)?.legs).toEqual([
      { origin: 'CLO', destination: 'CTG', date: '2027-01-08' },
      { origin: 'CTG', destination: 'CLO', date: '2027-01-12' },
    ])
  })

  it('usa el código de ciudad cuando se elige "todos los aeropuertos"', () => {
    const query = toFlightSearchQuery({ ...filled, destination: place('NYC') })
    expect(query?.legs[0]?.destination).toBe('NYC')
  })
})

describe('parámetros de URL', () => {
  it('ida y vuelta de URL a búsqueda y de vuelta', () => {
    const query = toFlightSearchQuery(filled)
    if (!query) throw new Error('búsqueda incompleta')
    const params = toSearchParams(query)
    expect(params).toBe('desde=CLO&hacia=CTG&salida=2027-01-08&regreso=2027-01-12&adultos=1')
    expect(fromSearchParams(params)).toEqual(query)
  })

  it('rechaza URLs mal formadas', () => {
    expect(fromSearchParams('desde=CL0&hacia=CTG&salida=2027-01-08')).toBeNull()
    expect(fromSearchParams('desde=CLO&hacia=CTG&salida=mañana')).toBeNull()
  })

  it('corrige valores fuera de rango', () => {
    expect(fromSearchParams('desde=CLO&hacia=CTG&salida=2027-01-08&adultos=0&cabina=nave')).toMatchObject({
      passengers: { adults: 1, children: 0, infants: 0 },
      cabin: 'economy',
      tripType: 'one_way',
    })
  })
})

describe('búsquedas recientes (HU-009)', () => {
  const recent = (destination: string, savedAt = '2026-11-27T10:00:00Z'): RecentSearch => {
    const query = toFlightSearchQuery({ ...filled, destination: place(destination) })
    if (!query) throw new Error('búsqueda incompleta')
    return { query, originLabel: 'Cali (CLO)', destinationLabel: destination, savedAt }
  }

  it('pone la más nueva primero y no duplica', () => {
    const list = addRecentSearch(addRecentSearch([recent('CTG')], recent('MDE')), recent('CTG', 'otra'))
    expect(list.map((item) => item.destinationLabel)).toEqual(['CTG', 'MDE'])
  })

  it('guarda como máximo 5', () => {
    const list = ['CTG', 'MDE', 'BOG', 'SMR', 'ADZ', 'MIA'].reduce<RecentSearch[]>(
      (acc, code) => addRecentSearch(acc, recent(code)),
      [],
    )
    expect(list).toHaveLength(MAX_RECENT_SEARCHES)
    expect(list[0]?.destinationLabel).toBe('MIA')
  })

  it('descarta datos guardados corruptos', () => {
    expect(parseRecentSearches('{no es json')).toEqual([])
    expect(parseRecentSearches('[{"foo":1}]')).toEqual([])
  })

  it('reconstruye el formulario desde una reciente', () => {
    const state = stateFromRecentSearch(recent('MDE'))
    expect(state?.destination?.code).toBe('MDE')
    expect(state?.returnDate).toBe('2027-01-12')
  })
})

describe('textos', () => {
  it('resume pasajeros y cabina', () => {
    expect(formatPassengerSummary({ adults: 2, children: 1, infants: 0 }, 'business')).toBe('3 pasajeros, Ejecutiva')
    expect(formatPassengerSummary({ adults: 1, children: 0, infants: 0 }, 'economy')).toBe('1 pasajero, Económica')
  })

  it('etiqueta aeropuertos y ciudades', () => {
    expect(formatPlaceLabel(place('CTG'))).toBe('Cartagena (CTG)')
    expect(formatPlaceLabel(place('MDE'))).toBe('Medellín (MDE)')
    expect(formatPlaceLabel(place('NYC'))).toBe('Nueva York · Todos los aeropuertos')
  })
})
