import type { Duffel } from '@duffel/api';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createDuffelClient, searchDuffelFlights } from '../providers/duffel/searchDuffelFlights.js';
import { ProviderNotConfiguredError, type FlightProvider } from './flight-provider.js';
import type { FlightSearchRequest } from './flight-search.schema.js';

@Injectable()
export class DuffelFlightProvider implements FlightProvider {
  readonly id = 'duffel' as const;
  private client: Duffel | undefined;

  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  search(query: FlightSearchRequest) {
    return searchDuffelFlights(this.getClient(), query);
  }

  private getClient(): Duffel {
    if (this.client) return this.client;
    const token = this.config.get<string>('DUFFEL_ACCESS_TOKEN');
    if (!token) throw new ProviderNotConfiguredError(this.id);
    this.client = createDuffelClient(token);
    return this.client;
  }
}
