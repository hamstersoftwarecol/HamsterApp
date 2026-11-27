import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, createHamsterApiClient, type FlightSearchBody } from './client'

const body: FlightSearchBody = {
  tripType: 'one_way',
  legs: [{ origin: 'BOG', destination: 'MDE', date: '2026-12-15' }],
  passengers: { adults: 1, children: 0, infants: 0 },
  cabin: 'economy',
}

const respond = (status: number, json: unknown) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(json), { status, headers: { 'content-type': 'application/json' } }),
  )

afterEach(() => vi.restoreAllMocks())

describe('createHamsterApiClient', () => {
  it('envía la búsqueda al endpoint y devuelve las ofertas', async () => {
    const fetchMock = respond(200, { offers: [], meta: { providerId: 'duffel', cached: false, searchedAt: 'x', latencyMs: 10 } })
    const result = await createHamsterApiClient('http://api.test').searchFlights(body)

    expect(result.meta.cached).toBe(false)
    const request = fetchMock.mock.calls[0]?.[0] as Request
    expect(request.url).toBe('http://api.test/v1/flights/search')
    expect(request.method).toBe('POST')
    expect(await request.json()).toEqual(body)
  })

  it('convierte los errores en ApiError con el mensaje del backend', async () => {
    respond(503, { message: 'El proveedor de vuelos no está configurado.', statusCode: 503 })
    await expect(createHamsterApiClient('http://api.test').searchFlights(body)).rejects.toMatchObject(
      new ApiError(503, 'El proveedor de vuelos no está configurado.'),
    )
  })

  it('une los mensajes de validación', async () => {
    respond(400, { message: ['legs: Solo ida necesita 1 tramo.', 'cabin: inválida'], statusCode: 400 })
    await expect(createHamsterApiClient('http://api.test').searchFlights(body)).rejects.toThrow(
      'legs: Solo ida necesita 1 tramo. cabin: inválida',
    )
  })

  it('consulta una oferta por id y reporta 410 si venció', async () => {
    const fetchMock = respond(410, { message: 'Esta oferta ya no está disponible.', statusCode: 410 })
    await expect(createHamsterApiClient('http://api.test').getOffer('off_123')).rejects.toMatchObject(new ApiError(410, 'Esta oferta ya no está disponible.'))
    expect((fetchMock.mock.calls[0]?.[0] as Request).url).toBe('http://api.test/v1/offers/off_123')
  })
})
