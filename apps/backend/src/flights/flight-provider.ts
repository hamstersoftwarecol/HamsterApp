import type { NormalizedFlightOffer } from '../providers/duffel/duffelOfferMapper.js';
import type { CreateProviderOrderInput } from '../providers/duffel/duffelOrderRequest.js';
import type { FlightSearchRequest } from './flight-search.schema.js';

/** Contrato común de proveedores (TE-05): agregar uno nuevo no cambia ni el servicio ni el front. */
export type FlightProvider = {
  readonly id: 'duffel' | 'demo';
  search: (query: FlightSearchRequest) => Promise<NormalizedFlightOffer[]>;
  /** Oferta con su precio actual (HU-300). null si ya no existe o venció. */
  getOffer: (offerId: string) => Promise<NormalizedFlightOffer | null>;
  /** Emite el tiquete (TE-20). Solo se llama una vez por orden: lo garantiza la transición atómica a 'issuing'. */
  createOrder: (input: CreateProviderOrderInput) => Promise<ProviderOrder>;
};

export type ProviderOrder = { providerOrderId: string; bookingReference: string };

export const FLIGHT_PROVIDER = Symbol('FLIGHT_PROVIDER');

export class ProviderNotConfiguredError extends Error {
  constructor(providerId: string) {
    super(`El proveedor ${providerId} no está configurado.`);
    this.name = 'ProviderNotConfiguredError';
  }
}
