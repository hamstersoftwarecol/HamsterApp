import createClient from 'openapi-fetch'
import type { paths } from './schema'

type SearchOperation = paths['/v1/flights/search']['post']
type OfferOperation = paths['/v1/offers/{offerId}']['get']
type CreateOrderOperation = paths['/v1/orders']['post']
type OrderOperation = paths['/v1/orders/{reference}']['get']

export type FlightSearchBody = SearchOperation['requestBody']['content']['application/json']
export type FlightSearchResult = SearchOperation['responses']['200']['content']['application/json']
export type ApiFlightOffer = FlightSearchResult['offers'][number]
export type OfferDetail = OfferOperation['responses']['200']['content']['application/json']
export type CreateOrderBody = CreateOrderOperation['requestBody']['content']['application/json']
export type Order = OrderOperation['responses']['200']['content']['application/json']
export type OrderStatus = Order['status']

/** Error de la API con el mensaje en español que ya devuelve el backend. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const messageFrom = (body: unknown): string => {
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body as { message: unknown }
    if (Array.isArray(message)) return message.join(' ')
    if (typeof message === 'string') return message
  }
  return 'No pudimos completar la búsqueda. Intenta de nuevo.'
}

/** Cliente tipado de la API de HamsterApp (TE-08). Los tipos salen de openapi.json, generado por el backend. */
export const createHamsterApiClient = (baseUrl: string) => {
  const client = createClient<paths>({ baseUrl })

  return {
    searchFlights: async (body: FlightSearchBody, signal?: AbortSignal): Promise<FlightSearchResult> => {
      const { data, error, response } = await client.POST('/v1/flights/search', { body, signal })
      if (!data) throw new ApiError(response.status, messageFrom(error))
      return data
    },
    /** HU-300: precio y disponibilidad actuales. Lanza ApiError 410 si la oferta venció. */
    getOffer: async (offerId: string, signal?: AbortSignal): Promise<OfferDetail> => {
      const { data, error, response } = await client.GET('/v1/offers/{offerId}', { params: { path: { offerId } }, signal })
      if (!data) throw new ApiError(response.status, messageFrom(error))
      return data
    },
    /** TE-22: crea la orden con el precio en pesos; trae checkoutUrl para ir a pagar. */
    createOrder: async (body: CreateOrderBody): Promise<Order> => {
      const { data, error, response } = await client.POST('/v1/orders', { body })
      if (!data) throw new ApiError(response.status, messageFrom(error))
      return data
    },
    /** HU-305: estado de la orden. transactionId es el id que Wompi agrega al volver del pago. */
    getOrder: async (reference: string, transactionId?: string, signal?: AbortSignal): Promise<Order> => {
      const { data, error, response } = await client.GET('/v1/orders/{reference}', {
        params: { path: { reference }, query: transactionId ? { transactionId } : {} },
        signal,
      })
      if (!data) throw new ApiError(response.status, messageFrom(error))
      return data
    },
  }
}

export type HamsterApiClient = ReturnType<typeof createHamsterApiClient>
