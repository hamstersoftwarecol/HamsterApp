import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import {
  GatewayTimeoutException,
  GoneException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CircuitOpenError, ResilienceService, ResilienceTimeoutError, type ResiliencePolicy } from '@nestjs/resilience';
import { quoteInCop, readCopQuoteConfig, UnsupportedCurrencyError, type CopQuoteConfig } from '../pricing/cop-quote.js';
import { FLIGHT_PROVIDER, ProviderNotConfiguredError, type FlightProvider } from './flight-provider.js';
import type { FlightSearchRequest, FlightSearchResponse, OfferDetailResponse } from './flight-search.schema.js';

export const DUFFEL_RESILIENCE_PRESET = 'duffel';
const DEFAULT_CACHE_TTL_MS = 10 * 60_000;

type CachedSearch = Pick<FlightSearchResponse, 'offers'> & { searchedAt: string };

/** Clave estable: la misma búsqueda produce la misma clave sin importar el orden de los campos. */
export const flightSearchCacheKey = ({ tripType, legs, passengers, cabin }: FlightSearchRequest): string =>
  [
    'flights:v1',
    tripType,
    legs.map((leg) => `${leg.origin}-${leg.destination}-${leg.date}`).join('|'),
    `${passengers.adults}-${passengers.children}-${passengers.infants}`,
    cabin,
  ].join(':');

@Injectable()
export class FlightsService {
  private readonly logger = new Logger(FlightsService.name);
  private readonly policy: ResiliencePolicy;
  private readonly cacheTtlMs: number;
  private readonly quoteConfig: CopQuoteConfig;

  constructor(
    @Inject(FLIGHT_PROVIDER) private readonly provider: FlightProvider,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @Inject(ResilienceService) resilience: ResilienceService,
    @Inject(ConfigService) config: ConfigService,
  ) {
    this.policy = resilience.preset(DUFFEL_RESILIENCE_PRESET);
    this.cacheTtlMs = Number(config.get('FLIGHT_SEARCH_CACHE_TTL_MS') ?? DEFAULT_CACHE_TTL_MS);
    // Tasa, margen y cargo de servicio en pesos (TE-25). El cargo se reemplaza por HU-220.
    this.quoteConfig = readCopQuoteConfig((key) => config.get<string>(key));
  }

  async search(query: FlightSearchRequest): Promise<FlightSearchResponse> {
    const key = flightSearchCacheKey(query);
    const cached = await this.cache.get<CachedSearch>(key);
    if (cached) {
      return { offers: cached.offers, meta: { providerId: this.provider.id, cached: true, searchedAt: cached.searchedAt, latencyMs: 0 } };
    }

    const startedAt = performance.now();
    const offers = await this.searchProvider(query);
    const latencyMs = Math.round(performance.now() - startedAt);
    const searchedAt = new Date().toISOString();
    await this.cache.set(key, { offers, searchedAt } satisfies CachedSearch, this.cacheTtlMs);
    this.logger.log(`Búsqueda ${key}: ${offers.length} ofertas en ${latencyMs} ms`);

    return { offers, meta: { providerId: this.provider.id, cached: false, searchedAt, latencyMs } };
  }

  /** HU-300: precio y disponibilidad actuales de una oferta, sin caché. */
  async getOffer(offerId: string): Promise<OfferDetailResponse> {
    let offer;
    try {
      offer = await this.policy.execute(() => this.provider.getOffer(offerId), { source: 'FlightsService.getOffer' });
    } catch (error) {
      throw this.toHttpError(error);
    }
    if (!offer) {
      throw new GoneException('Esta oferta ya no está disponible. Vuelve a los resultados para ver precios actualizados.');
    }
    return { offer, pricing: this.quote(offer), checkedAt: new Date().toISOString(),
    };
  }

  /** Total en pesos que se cobra con Wompi (TE-25). */
  quote(offer: { totalAmountMinor: number; currency: string }) {
    try {
      return quoteInCop({ amountMinor: offer.totalAmountMinor, currency: offer.currency }, this.quoteConfig);
    } catch (error) {
      if (error instanceof UnsupportedCurrencyError) {
        this.logger.error(error.message);
        throw new ServiceUnavailableException('No podemos cotizar esta oferta en pesos en este momento.');
      }
      throw error;
    }
  }

  private async searchProvider(query: FlightSearchRequest) {
    try {
      return await this.policy.execute(() => this.provider.search(query), { source: 'FlightsService.search' });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  private toHttpError(error: unknown) {
    if (error instanceof ProviderNotConfiguredError) {
      return new ServiceUnavailableException('El proveedor de vuelos no está configurado. Falta DUFFEL_ACCESS_TOKEN.');
    }
    if (error instanceof CircuitOpenError) {
      return new ServiceUnavailableException('El proveedor de vuelos tiene fallas. Intenta de nuevo en unos segundos.');
    }
    if (error instanceof ResilienceTimeoutError) {
      return new GatewayTimeoutException('Las aerolíneas tardaron demasiado en responder. Intenta de nuevo.');
    }
    this.logger.error('Error del proveedor de vuelos', error instanceof Error ? error.stack : String(error));
    return new ServiceUnavailableException('No pudimos consultar las aerolíneas. Intenta de nuevo.');
  }
}
