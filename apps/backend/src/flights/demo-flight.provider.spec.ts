import type { ConfigService } from '@nestjs/config';
import { buildDemoOffers, DemoFlightProvider } from './demo-flight.provider.js';
import { DuffelFlightProvider } from './duffel-flight.provider.js';
import type { FlightSearchRequest } from './flight-search.schema.js';
import { flightSearchResponseSchema } from './flight-search.schema.js';
import { selectFlightProvider } from './flights.module.js';

const query: FlightSearchRequest = {
  tripType: 'round_trip',
  legs: [
    { origin: 'CLO', destination: 'CTG', date: '2027-01-08' },
    { origin: 'CTG', destination: 'CLO', date: '2027-01-12' },
  ],
  passengers: { adults: 2, children: 0, infants: 1 },
  cabin: 'economy',
};
const now = new Date('2026-11-27T12:00:00Z');

describe('buildDemoOffers', () => {
  it('es determinista: la misma búsqueda produce los mismos vuelos', () => {
    expect(buildDemoOffers(query, now)).toEqual(buildDemoOffers(query, now));
  });

  it('marca cada oferta como demostración y cumple el contrato de la API', () => {
    const offers = buildDemoOffers(query, now);
    expect(offers.every((offer) => offer.providerId === 'demo')).toBe(true);
    const parsed = flightSearchResponseSchema.safeParse({
      offers,
      meta: { providerId: 'demo', cached: false, searchedAt: now.toISOString(), latencyMs: 0 },
    });
    expect(parsed.success).toBe(true);
  });

  it('respeta la ruta, las fechas, los pasajeros y el orden por precio', () => {
    const offers = buildDemoOffers(query, now);
    for (const offer of offers) {
      expect(offer.passengerCount).toBe(3);
      const [outbound, inbound] = offer.itineraries;
      expect(outbound?.segments[0]?.origin).toBe('CLO');
      expect(outbound?.segments.at(-1)?.destination).toBe('CTG');
      expect(outbound?.segments[0]?.departureAt.startsWith('2027-01-08')).toBe(true);
      expect(inbound?.segments[0]?.origin).toBe('CTG');
    }
    const prices = offers.map((offer) => offer.totalAmountMinor);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe('selectFlightProvider', () => {
  const config = (values: Record<string, string>) => ({ get: (key: string) => values[key] }) as unknown as ConfigService;

  it('usa demostración solo si se pide y no es producción', () => {
    expect(selectFlightProvider(config({ FLIGHT_PROVIDER: 'demo' }))).toBeInstanceOf(DemoFlightProvider);
    expect(selectFlightProvider(config({ FLIGHT_PROVIDER: 'demo', NODE_ENV: 'production' }))).toBeInstanceOf(DuffelFlightProvider);
    expect(selectFlightProvider(config({}))).toBeInstanceOf(DuffelFlightProvider);
  });
});
