import { describe, expect, it } from 'vitest'
import { applyFilters, buildFacets, toggleValue } from './filters'
import { formatDuration, formatOfferPrice, formatStops, formatTime, isExpired, isStale } from './format'
import { arrivalDayOffset, layoversOf, maxStops, sortOffers, sortSummaries, totalDuration, type FlightOffer, type Segment } from './offers'

const seg = (origin: string, destination: string, departureAt: string, arrivalAt: string, carrier = 'AV'): Segment => ({
  marketingCarrier: carrier,
  marketingCarrierName: carrier,
  operatingCarrierName: carrier,
  flightNumber: '100',
  origin,
  destination,
  departureAt,
  arrivalAt,
  durationMinutes: null,
  aircraftName: null,
})

const offer = (id: string, price: number, airline: string, segments: Segment[], durationMinutes: number | null = null): FlightOffer => ({
  id,
  providerId: 'demo',
  ownerAirline: airline,
  ownerAirlineName: `Aerolínea ${airline}`,
  ownerLogoUrl: null,
  totalAmountMinor: price,
  currency: 'USD',
  passengerCount: 1,
  expiresAt: '2026-11-27T12:30:00Z',
  priceObservedAt: '2026-11-27T12:00:00Z',
  itineraries: [{ durationMinutes, segments }],
})

// Barato pero lento con escala, caro y rápido directo, y uno equilibrado.
const cheapSlow = offer('barato', 10_000, 'P5', [
  seg('CLO', 'BOG', '2027-01-08T05:40:00', '2027-01-08T06:40:00', 'P5'),
  seg('BOG', 'CTG', '2027-01-08T10:40:00', '2027-01-08T12:10:00', 'P5'),
])
const pricyFast = offer('caro', 30_000, 'AV', [seg('CLO', 'CTG', '2027-01-08T07:15:00', '2027-01-08T08:45:00')])
const balanced = offer('equilibrado', 14_000, 'LA', [seg('CLO', 'CTG', '2027-01-08T09:50:00', '2027-01-08T11:30:00', 'LA')])
const offers = [pricyFast, cheapSlow, balanced]

describe('orden (HU-022)', () => {
  it('más barato y más rápido', () => {
    expect(sortOffers(offers, 'cheapest').map((o) => o.id)).toEqual(['barato', 'equilibrado', 'caro'])
    expect(sortOffers(offers, 'fastest').map((o) => o.id)).toEqual(['caro', 'equilibrado', 'barato'])
  })

  it('"Mejor" premia el equilibrio entre precio, duración y escalas', () => {
    expect(sortOffers(offers, 'best')[0]?.id).toBe('equilibrado')
  })

  it('no modifica la lista original', () => {
    sortOffers(offers, 'cheapest')
    expect(offers.map((o) => o.id)).toEqual(['caro', 'barato', 'equilibrado'])
  })

  it('resume el primer resultado de cada orden', () => {
    expect(sortSummaries(offers).map((s) => s.top?.amountMinor)).toEqual([14_000, 10_000, 30_000])
  })
})

describe('duración y escalas', () => {
  it('calcula la duración desde los horarios si el proveedor no la manda', () => {
    expect(totalDuration(cheapSlow)).toBe(390)
    expect(maxStops(cheapSlow)).toBe(1)
  })

  it('usa la duración del proveedor cuando existe', () => {
    expect(totalDuration(offer('x', 1, 'AV', [seg('A', 'B', '2027-01-08T07:00:00', '2027-01-08T08:00:00')], 75))).toBe(75)
  })
})

describe('escalas del detalle (HU-028)', () => {
  it('detecta escala larga, cambio de aeropuerto y conexión nocturna', () => {
    const itinerary = {
      durationMinutes: null,
      segments: [
        seg('BOG', 'JFK', '2027-01-08T18:00:00', '2027-01-08T23:30:00'),
        seg('LGA', 'MIA', '2027-01-09T06:00:00', '2027-01-09T09:00:00'),
      ],
    }
    expect(layoversOf(itinerary)).toEqual([{ airport: 'JFK', minutes: 390, changesAirport: true, overnight: true, isLong: true }])
    expect(arrivalDayOffset(itinerary)).toBe(1)
  })

  it('un vuelo directo no tiene escalas ni +1', () => {
    expect(layoversOf(pricyFast.itineraries[0]!)).toEqual([])
    expect(arrivalDayOffset(pricyFast.itineraries[0]!)).toBe(0)
  })
})

describe('filtros (HU-023, HU-024)', () => {
  it('filtra por escalas y por aerolínea', () => {
    expect(applyFilters(offers, { stops: ['direct'], airlines: [] }).map((o) => o.id).sort()).toEqual(['caro', 'equilibrado'])
    expect(applyFilters(offers, { stops: [], airlines: ['P5', 'LA'] }).map((o) => o.id).sort()).toEqual(['barato', 'equilibrado'])
    expect(applyFilters(offers, { stops: ['direct'], airlines: ['P5'] })).toEqual([])
  })

  it('calcula opciones con su precio mínimo', () => {
    const facets = buildFacets(offers)
    expect(facets.stops).toEqual([
      { bucket: 'direct', count: 2, minAmountMinor: 14_000 },
      { bucket: 'one', count: 1, minAmountMinor: 10_000 },
      { bucket: 'twoPlus', count: 0, minAmountMinor: null },
    ])
    expect(facets.airlines.map((a) => a.code)).toEqual(['P5', 'LA', 'AV'])
  })

  it('activa y desactiva una opción', () => {
    expect(toggleValue(['direct'], 'one')).toEqual(['direct', 'one'])
    expect(toggleValue(['direct', 'one'], 'direct')).toEqual(['one'])
  })
})

describe('formatos', () => {
  it('hora, duración, escalas y precio', () => {
    expect(formatTime('2027-01-08T07:15:00')).toBe('07:15')
    expect(formatDuration(65)).toBe('1 h 5 min')
    expect(formatDuration(45)).toBe('45 min')
    expect(formatDuration(120)).toBe('2 h')
    expect(formatStops(0)).toBe('Directo')
    expect(formatStops(2)).toBe('2 escalas')
    expect(formatOfferPrice({ totalAmountMinor: 18_940, currency: 'USD' }).replace(/\s/g, ' ')).toBe('US$ 189,40')
  })

  it('resultados viejos y ofertas vencidas (HU-031)', () => {
    const now = Date.parse('2026-11-27T12:20:00Z')
    expect(isStale('2026-11-27T12:00:00Z', now)).toBe(true)
    expect(isStale('2026-11-27T12:10:00Z', now)).toBe(false)
    expect(isExpired({ expiresAt: '2026-11-27T12:19:00Z' }, now)).toBe(true)
    expect(isExpired({ expiresAt: '2026-11-27T12:30:00Z' }, now)).toBe(false)
  })
})
