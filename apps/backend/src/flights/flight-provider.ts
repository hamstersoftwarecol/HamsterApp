import type { NormalizedFlightOffer } from '../providers/duffel/duffelOfferMapper.js';
import type { FlightSearchRequest } from './flight-search.schema.js';

/** Contrato común de proveedores (TE-05): agregar uno nuevo no cambia ni el servicio ni el front. */
export type FlightProvider = {
  readonly id: 'duffel' | 'demo';
  search: (query: FlightSearchRequest) => Promise<NormalizedFlightOffer[]>;
};

export const FLIGHT_PROVIDER = Symbol('FLIGHT_PROVIDER');

export class ProviderNotConfiguredError extends Error {
  constructor(providerId: string) {
    super(`El proveedor ${providerId} no está configurado.`);
    this.name = 'ProviderNotConfiguredError';
  }
}
