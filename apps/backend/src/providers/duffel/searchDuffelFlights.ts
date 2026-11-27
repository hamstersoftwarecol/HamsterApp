import { Duffel } from '@duffel/api';
import { type NormalizedFlightOffer, mapDuffelOffer } from './duffelOfferMapper.js';

export type DuffelSearchParams = {
  legs: { origin: string; destination: string; date: string }[];
  passengers: { adults: number; children: number; infants: number };
  cabin?: 'economy' | 'premium_economy' | 'business' | 'first';
};

/** Tiempo máximo de espera a las aerolíneas dentro de Duffel. El tiempo límite total lo pone el preset de resiliencia. */
const SUPPLIER_TIMEOUT_MS = 10_000;

export const createDuffelClient = (token: string) => new Duffel({ token });

const toDuffelPassengers = ({ adults, children, infants }: DuffelSearchParams['passengers']) => [
  ...Array.from({ length: adults }, () => ({ type: 'adult' as const })),
  // Duffel pide la edad para menores; usamos edades representativas hasta que el checkout (E17) las pida.
  ...Array.from({ length: children }, () => ({ age: 8 })),
  ...Array.from({ length: infants }, () => ({ age: 1 })),
];

export const searchDuffelFlights = async (client: Duffel, params: DuffelSearchParams): Promise<NormalizedFlightOffer[]> => {
  const response = await client.offerRequests.create({
    slices: params.legs.map((leg) => ({
      origin: leg.origin,
      destination: leg.destination,
      departure_date: leg.date,
      arrival_time: null,
      departure_time: null,
    })),
    passengers: toDuffelPassengers(params.passengers),
    cabin_class: params.cabin ?? 'economy',
    return_offers: true,
    supplier_timeout: SUPPLIER_TIMEOUT_MS,
  });

  const observedAt = new Date().toISOString();
  return response.data.offers
    .map((offer) => mapDuffelOffer(offer, observedAt))
    .sort((a, b) => a.totalAmountMinor - b.totalAmountMinor);
};
