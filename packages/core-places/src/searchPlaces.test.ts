import { describe, expect, it } from 'vitest'
import { findPlaceByCode, searchPlaces } from './searchPlaces'

const codes = (query: string) => searchPlaces(query).map((place) => place.code)

describe('searchPlaces', () => {
  it('encuentra por código IATA exacto y lo pone primero', () => {
    expect(codes('ctg')[0]).toBe('CTG')
  })

  it('encuentra por ciudad sin tildes', () => {
    expect(codes('bogota')).toContain('BOG')
  })

  it('encuentra por nombre del aeropuerto', () => {
    expect(codes('el dorado')).toContain('BOG')
  })

  it('tolera un error de tipeo', () => {
    expect(codes('medelin')).toContain('MDE')
  })

  it('ofrece "todos los aeropuertos" en ciudades con código IATA propio', () => {
    const results = searchPlaces('nueva york')
    expect(results[0]).toMatchObject({ type: 'city', code: 'NYC', airportCodes: ['JFK', 'EWR', 'LGA'] })
    expect(results.map((place) => place.code)).toEqual(expect.arrayContaining(['JFK', 'EWR', 'LGA']))
  })

  it('muestra los dos aeropuertos de Medellín por separado', () => {
    expect(codes('medellin').slice(0, 2).sort()).toEqual(['EOH', 'MDE'])
  })

  it('devuelve vacío para consultas de menos de 2 letras', () => {
    expect(searchPlaces('b')).toEqual([])
  })

  it('limita la cantidad de resultados', () => {
    expect(searchPlaces('an', { limit: 4 }).length).toBeLessThanOrEqual(4)
  })

  it('no devuelve coincidencias absurdas', () => {
    expect(searchPlaces('zzzzqq')).toEqual([])
  })
})

describe('findPlaceByCode', () => {
  it('encuentra un aeropuerto por código', () => {
    expect(findPlaceByCode('ADZ')?.cityName).toBe('San Andrés')
  })

  it('devuelve undefined si no existe', () => {
    expect(findPlaceByCode('XXX')).toBeUndefined()
  })
})
