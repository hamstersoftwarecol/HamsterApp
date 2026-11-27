import type { Duffel } from '@duffel/api';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mapDuffelOffer } from '../providers/duffel/duffelOfferMapper.js';
import { buildDuffelOrderRequest, type CreateProviderOrderInput } from '../providers/duffel/duffelOrderRequest.js';
import { createDuffelClient, searchDuffelFlights } from '../providers/duffel/searchDuffelFlights.js';
import { ProviderNotConfiguredError, type FlightProvider } from './flight-provider.js';
import type { FlightSearchRequest } from './flight-search.schema.js';

/** Duffel responde 404 o 422 cuando la oferta ya no existe o venció. */
const isNotFound = (error: unknown) => {
  const status = (error as { meta?: { status?: number } } | null)?.meta?.status;
  return status === 404 || status === 422;
};

@Injectable()
export class DuffelFlightProvider implements FlightProvider {
  readonly id = 'duffel' as const;
  private client: Duffel | undefined;

  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  search(query: FlightSearchRequest) {
    return searchDuffelFlights(this.getClient(), query);
  }

  async getOffer(offerId: string) {
    try {
      const { data } = await this.getClient().offers.get(offerId);
      return mapDuffelOffer(data, new Date().toISOString());
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
  }

  async createOrder(input: CreateProviderOrderInput) {
    const { data } = await this.getClient().orders.create(buildDuffelOrderRequest(input));
    return { providerOrderId: data.id, bookingReference: data.booking_reference };
  }

  private getClient(): Duffel {
    if (this.client) return this.client;
    const token = this.config.get<string>('DUFFEL_ACCESS_TOKEN');
    if (!token) throw new ProviderNotConfiguredError(this.id);
    this.client = createDuffelClient(token);
    return this.client;
  }
}
