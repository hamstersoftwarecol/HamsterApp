import { GatewayTimeoutException, GoneException, ServiceUnavailableException } from '@nestjs/common';
import type { Cache } from '@nestjs/cache-manager';
import type { ConfigService } from '@nestjs/config';
import { CircuitOpenError, ResilienceTimeoutError, type ResilienceService } from '@nestjs/resilience';
import type { NormalizedFlightOffer } from '../providers/duffel/duffelOfferMapper.js';
import { ProviderNotConfiguredError, type FlightProvider } from './flight-provider.js';
import { flightSearchRequestSchema, type FlightSearchRequest } from './flight-search.schema.js';
import { FlightsService, flightSearchCacheKey } from './flights.service.js';

const query: FlightSearchRequest = {
  tripType: 'round_trip',
  legs: [
    { origin: 'BOG', destination: 'MDE', date: '2026-12-15' },
    { origin: 'MDE', destination: 'BOG', date: '2026-12-20' },
  ],
  passengers: { adults: 1, children: 0, infants: 0 },
  cabin: 'economy',
};

const offer: NormalizedFlightOffer = {
  id: 'off_1',
  providerId: 'duffel',
  ownerAirline: 'AV',
  ownerAirlineName: 'Avianca',
  ownerLogoUrl: null,
  totalAmountMinor: 18940,
  currency: 'USD',
  passengerCount: 1,
  passengers: [{ id: 'pas_1', type: 'adult' }],
  conditions: { refundBeforeDeparture: null, changeBeforeDeparture: null },
  expiresAt: '2026-11-27T03:30:00Z',
  priceObservedAt: '2026-11-27T03:00:00Z',
  itineraries: [],
};

const memoryCache = () => {
  const store = new Map<string, unknown>();
  const ttls = new Map<string, number | undefined>();
  const cache = {
    get: vi.fn(async (key: string) => store.get(key)),
    set: vi.fn(async (key: string, value: unknown, ttl?: number) => {
      store.set(key, value);
      ttls.set(key, ttl);
    }),
  };
  return { cache: cache as unknown as Cache, ttls };
};

const passthroughResilience = { preset: () => ({ execute: (fn: () => unknown) => Promise.resolve().then(fn) }) } as unknown as ResilienceService;
const config = (values: Record<string, string> = {}) => ({ get: (key: string) => values[key] }) as unknown as ConfigService;

const buildService = (
  search: FlightProvider['search'],
  configValues?: Record<string, string>,
  getOffer: FlightProvider['getOffer'] = async () => null,
) => {
  const provider: FlightProvider = { id: 'duffel', search: vi.fn(search), getOffer: vi.fn(getOffer), createOrder: vi.fn() };
  const { cache, ttls } = memoryCache();
  const service = new FlightsService(provider, cache, passthroughResilience, config(configValues));
  return { service, provider, ttls };
};

describe('FlightsService', () => {
  it('busca en el proveedor y guarda en caché con el TTL configurado (TE-06)', async () => {
    const { service, provider, ttls } = buildService(async () => [offer], { FLIGHT_SEARCH_CACHE_TTL_MS: '60000' });

    const first = await service.search(query);
    const second = await service.search(query);

    expect(first.meta.cached).toBe(false);
    expect(second.meta).toMatchObject({ cached: true, latencyMs: 0 });
    expect(second.offers).toEqual([offer]);
    expect(provider.search).toHaveBeenCalledTimes(1);
    expect(ttls.get(flightSearchCacheKey(query))).toBe(60_000);
  });

  it('usa 10 minutos de caché por defecto', async () => {
    const { service, ttls } = buildService(async () => [offer]);
    await service.search(query);
    expect(ttls.get(flightSearchCacheKey(query))).toBe(600_000);
  });

  it('responde 503 si falta el token de Duffel, sin inventar precios', async () => {
    const { service } = buildService(async () => {
      throw new ProviderNotConfiguredError('duffel');
    });
    await expect(service.search(query)).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('responde 503 con el circuito abierto', async () => {
    const { service } = buildService(async () => {
      throw new CircuitOpenError('duffel', 30_000);
    });
    await expect(service.search(query)).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('responde 504 cuando las aerolíneas no contestan a tiempo', async () => {
    const { service } = buildService(async () => {
      throw new ResilienceTimeoutError(15_000, 'duffel');
    });
    await expect(service.search(query)).rejects.toBeInstanceOf(GatewayTimeoutException);
  });

  it('no guarda en caché una búsqueda fallida', async () => {
    let calls = 0;
    const { service } = buildService(async () => {
      calls += 1;
      if (calls === 1) throw new Error('falla de red');
      return [offer];
    });
    await expect(service.search(query)).rejects.toBeInstanceOf(ServiceUnavailableException);
    await expect(service.search(query)).resolves.toMatchObject({ meta: { cached: false } });
  });
});

describe('FlightsService.getOffer (HU-300)', () => {
  it('cotiza la oferta en pesos con la tasa, el margen y el cargo configurados (TE-25)', async () => {
    const env = { FX_RATES_TO_COP: 'USD:4000', FX_MARGIN_PERCENT: '0', SERVICE_FEE_COP: '20000' };
    const { service } = buildService(async () => [], env, async () => offer);
    const detail = await service.getOffer('off_1');
    expect(detail.pricing).toMatchObject({ offerTotalMinor: 18940, offerCurrency: 'USD', airfareMinor: 75_760_000, serviceFeeMinor: 2_000_000, totalMinor: 77_760_000, currency: 'COP' });
  });

  it('responde 503 si no hay tasa para la moneda de la oferta', async () => {
    const { service } = buildService(async () => [], { FX_RATES_TO_COP: 'EUR:4400' }, async () => offer);
    await expect(service.getOffer('off_1')).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('responde 410 si la oferta venció', async () => {
    const { service } = buildService(async () => []);
    await expect(service.getOffer('off_viejo')).rejects.toBeInstanceOf(GoneException);
  });
});

describe('flightSearchCacheKey', () => {
  it('distingue búsquedas distintas y repite la misma clave para la misma búsqueda', () => {
    const otherCabin = { ...query, cabin: 'business' as const };
    expect(flightSearchCacheKey(query)).toBe(flightSearchCacheKey({ ...query }));
    expect(flightSearchCacheKey(query)).not.toBe(flightSearchCacheKey(otherCabin));
  });
});

describe('flightSearchRequestSchema', () => {
  it('acepta una búsqueda válida', () => {
    expect(flightSearchRequestSchema.safeParse(query).success).toBe(true);
  });

  it.each([
    ['origen igual a destino', { ...query, legs: [{ origin: 'BOG', destination: 'BOG', date: '2026-12-15' }, query.legs[1]] }],
    ['más bebés que adultos', { ...query, passengers: { adults: 1, children: 0, infants: 2 } }],
    ['más de 9 pasajeros', { ...query, passengers: { adults: 5, children: 5, infants: 0 } }],
    ['ida y vuelta con un solo tramo', { ...query, legs: [query.legs[0]] }],
    ['código IATA en minúscula', { ...query, legs: [{ origin: 'bog', destination: 'MDE', date: '2026-12-15' }, query.legs[1]] }],
    ['regreso antes de la salida', { ...query, legs: [query.legs[0], { origin: 'MDE', destination: 'BOG', date: '2026-12-01' }] }],
  ])('rechaza %s', (_, body) => {
    expect(flightSearchRequestSchema.safeParse(body).success).toBe(false);
  });
});
