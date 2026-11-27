import { describe, expect, it } from 'vitest'
import { AIRPORTS } from './airports'
import { distanceKm, findNearestAirport } from './nearestAirport'

describe('distanceKm', () => {
  it('calcula Bogotá–Medellín en unos 215 km en línea recta', () => {
    const distance = distanceKm({ latitude: 4.7, longitude: -74.15 }, { latitude: 6.16, longitude: -75.42 })
    expect(distance).toBeGreaterThan(200)
    expect(distance).toBeLessThan(230)
  })
})

describe('findNearestAirport (HU-003)', () => {
  it('sugiere El Dorado desde el centro de Bogotá', () => {
    expect(findNearestAirport({ latitude: 4.61, longitude: -74.08 })?.code).toBe('BOG')
  })

  it('sugiere Olaya Herrera desde El Poblado, en Medellín', () => {
    expect(findNearestAirport({ latitude: 6.21, longitude: -75.57 })?.code).toBe('EOH')
  })

  it('sugiere Cali desde Palmira', () => {
    expect(findNearestAirport({ latitude: 3.53, longitude: -76.3 })?.code).toBe('CLO')
  })

  it('no sugiere nada lejos de la cobertura del catálogo', () => {
    expect(findNearestAirport({ latitude: 48.85, longitude: 2.35 })).toBeUndefined()
  })

  it('todos los aeropuertos tienen coordenadas válidas', () => {
    for (const airport of AIRPORTS) {
      expect(Math.abs(airport.latitude)).toBeLessThanOrEqual(90)
      expect(Math.abs(airport.longitude)).toBeLessThanOrEqual(180)
    }
  })
})
