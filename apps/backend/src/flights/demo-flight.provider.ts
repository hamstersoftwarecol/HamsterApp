import { Injectable } from '@nestjs/common';
import type { NormalizedFlightOffer, NormalizedSegment } from '../providers/duffel/duffelOfferMapper.js';
import type { CreateProviderOrderInput } from '../providers/duffel/duffelOrderRequest.js';
import type { FlightProvider } from './flight-provider.js';
import type { FlightSearchRequest } from './flight-search.schema.js';

/**
 * Proveedor de DEMOSTRACIÓN para desarrollar la interfaz sin token de Duffel.
 * Genera vuelos de forma determinista (misma búsqueda, mismos vuelos). No son precios reales:
 * solo se activa fuera de producción y cada oferta lleva providerId 'demo', que la interfaz muestra con un aviso.
 */

type Airline = { code: string; name: string };

const AIRLINES: Airline[] = [
  { code: 'AV', name: 'Avianca' },
  { code: 'LA', name: 'LATAM Airlines' },
  { code: 'P5', name: 'Wingo' },
  { code: '9R', name: 'SATENA' },
];

const DEPARTURE_TIMES = ['05:40', '07:15', '09:50', '12:30', '15:05', '18:20', '21:45'];
const DEMO_LATENCY_MS = 700;

/** Generador pseudoaleatorio con semilla (mulberry32): resultados repetibles por búsqueda. */
const seededRandom = (seedText: string) => {
  let seed = 1779033703;
  for (let index = 0; index < seedText.length; index++) seed = Math.imul(seed ^ seedText.charCodeAt(index), 2654435761) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const shiftLocal = (localIso: string, minutes: number) =>
  new Date(new Date(`${localIso}Z`).getTime() + minutes * 60_000).toISOString().slice(0, 19);

const segment = (
  airline: Airline,
  origin: string,
  destination: string,
  departureAt: string,
  durationMinutes: number,
  random: () => number,
): NormalizedSegment => ({
  marketingCarrier: airline.code,
  marketingCarrierName: airline.name,
  operatingCarrierName: airline.name,
  flightNumber: String(100 + Math.floor(random() * 8900)),
  origin,
  destination,
  departureAt,
  arrivalAt: shiftLocal(departureAt, durationMinutes),
  durationMinutes,
  aircraftName: random() > 0.5 ? 'Airbus A320' : 'Boeing 787-8',
});

const buildItinerary = (
  leg: FlightSearchRequest['legs'][number],
  airline: Airline,
  time: string,
  withStop: boolean,
  random: () => number,
) => {
  const departureAt = `${leg.date}T${time}:00`;
  const flightMinutes = 55 + Math.floor(random() * 80);
  if (!withStop) {
    return { durationMinutes: flightMinutes, fareBrandName: null, baggage: { carryOn: null, checked: null }, segments: [segment(airline, leg.origin, leg.destination, departureAt, flightMinutes, random)] };
  }
  const hub = leg.origin === 'BOG' || leg.destination === 'BOG' ? 'PTY' : 'BOG';
  const firstMinutes = Math.round(flightMinutes * 0.6);
  const layoverMinutes = 60 + Math.floor(random() * 120);
  const first = segment(airline, leg.origin, hub, departureAt, firstMinutes, random);
  const second = segment(airline, hub, leg.destination, shiftLocal(departureAt, firstMinutes + layoverMinutes), flightMinutes, random);
  return { durationMinutes: firstMinutes + layoverMinutes + flightMinutes, fareBrandName: null, baggage: { carryOn: null, checked: null }, segments: [first, second] };
};

type DemoFare = {
  name: string;
  priceFactor: number;
  baggage: { carryOn: number; checked: number };
  refund: NormalizedFlightOffer['conditions']['refundBeforeDeparture'];
  change: NormalizedFlightOffer['conditions']['changeBeforeDeparture'];
};

const FARES: DemoFare[] = [
  { name: 'Basic', priceFactor: 1, baggage: { carryOn: 1, checked: 0 }, refund: { allowed: false, penaltyMinor: null, penaltyCurrency: null }, change: { allowed: false, penaltyMinor: null, penaltyCurrency: null } },
  { name: 'Classic', priceFactor: 1.25, baggage: { carryOn: 1, checked: 1 }, refund: { allowed: false, penaltyMinor: null, penaltyCurrency: null }, change: { allowed: true, penaltyMinor: 4500, penaltyCurrency: 'USD' } },
  { name: 'Flex', priceFactor: 1.6, baggage: { carryOn: 1, checked: 1 }, refund: { allowed: true, penaltyMinor: 3000, penaltyCurrency: 'USD' }, change: { allowed: true, penaltyMinor: 0, penaltyCurrency: 'USD' } },
];

/** Vuelos de demostración: varias combinaciones de vuelos, cada una con 2 o 3 tarifas (como Duffel). */
export const buildDemoOffers = (query: FlightSearchRequest, now = new Date()): NormalizedFlightOffer[] => {
  const random = seededRandom(JSON.stringify(query));
  const passengerCount = query.passengers.adults + query.passengers.children + query.passengers.infants;
  const cabinFactor = { economy: 1, premium_economy: 1.6, business: 3.2, first: 5 }[query.cabin];
  const flightCount = 4 + Math.floor(random() * 4);

  return Array.from({ length: flightCount }, (_, flightIndex) => {
    const airline = AIRLINES[Math.floor(random() * AIRLINES.length)] ?? AIRLINES[0]!;
    const withStop = random() < 0.35;
    const itineraries = query.legs.map((leg) =>
      buildItinerary(leg, airline, DEPARTURE_TIMES[Math.floor(random() * DEPARTURE_TIMES.length)] ?? '07:15', withStop, random),
    );
    const perPassengerUsd = (70 + random() * 160) * query.legs.length * cabinFactor * (withStop ? 0.85 : 1);
    const fares = random() < 0.4 ? FARES.slice(1) : FARES;
    return fares.map((fare, fareIndex) => ({
      id: `demo_${flightIndex}${fareIndex}_${Math.floor(random() * 1e9).toString(36)}`,
      providerId: 'demo' as const,
      ownerAirline: airline.code,
      ownerAirlineName: airline.name,
      ownerLogoUrl: null,
      totalAmountMinor: Math.round(perPassengerUsd * fare.priceFactor * passengerCount * 100),
      currency: 'USD',
      passengerCount,
      passengers: [
        ...Array.from({ length: query.passengers.adults }, () => 'adult' as const),
        ...Array.from({ length: query.passengers.children }, () => 'child' as const),
        ...Array.from({ length: query.passengers.infants }, () => 'infant' as const),
      ].map((type, index) => ({ id: `demo_pas_${index + 1}`, type })),
      expiresAt: new Date(now.getTime() + 30 * 60_000).toISOString(),
      priceObservedAt: now.toISOString(),
      conditions: { refundBeforeDeparture: fare.refund, changeBeforeDeparture: fare.change },
      itineraries: itineraries.map((itinerary) => ({ ...itinerary, fareBrandName: fare.name, baggage: fare.baggage })),
    }));
  })
    .flat()
    .sort((a, b) => a.totalAmountMinor - b.totalAmountMinor);
};

@Injectable()
export class DemoFlightProvider implements FlightProvider {
  readonly id = 'demo' as const;
  /** Ofertas entregadas en búsquedas, para poder revalidarlas en el checkout. Solo memoria: es demostración. */
  private readonly issued = new Map<string, NormalizedFlightOffer>();

  async search(query: FlightSearchRequest) {
    await new Promise((resolve) => setTimeout(resolve, DEMO_LATENCY_MS));
    const offers = buildDemoOffers(query);
    for (const offer of offers) this.issued.set(offer.id, offer);
    return offers;
  }

  async getOffer(offerId: string) {
    const offer = this.issued.get(offerId);
    if (!offer || Date.parse(offer.expiresAt) <= Date.now()) return null;
    return { ...offer, priceObservedAt: new Date().toISOString() };
  }

  /** Reserva ficticia: el código empieza por DEMO para que nadie lo confunda con uno real. */
  async createOrder(input: CreateProviderOrderInput) {
    const random = seededRandom(input.reference);
    const code = Array.from({ length: 2 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(random() * 32)]).join('');
    return { providerOrderId: `demo_ord_${input.reference}`, bookingReference: `DEMO${code}` };
  }
}
