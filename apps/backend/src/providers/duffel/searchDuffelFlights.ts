import { Duffel } from '@duffel/api';
import { type NormalizedFlightOffer, mapDuffelOffer } from './duffelOfferMapper.js';

export type DuffelSearchParams = {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  cabin?: 'economy' | 'premium_economy' | 'business' | 'first';
};

/** Tiempo máximo de espera a las aerolíneas. Supera el objetivo de 3 s de HU-021: la PoC mide la latencia real y TE-05 lo ajusta. */
const SUPPLIER_TIMEOUT_MS = 10_000;

export const createDuffelClient = (token: string) => new Duffel({ token });

export const searchDuffelFlights = async (
  client: Duffel,
  params: DuffelSearchParams,
): Promise<NormalizedFlightOffer[]> => {
  const slices = [
    { origin: params.origin, destination: params.destination, departure_date: params.departureDate },
    ...(params.returnDate
      ? [{ origin: params.destination, destination: params.origin, departure_date: params.returnDate }]
      : []),
  ];

  const response = await client.offerRequests.create({
    slices: slices.map((slice) => ({ ...slice, arrival_time: null, departure_time: null })),
    passengers: Array.from({ length: params.adults }, () => ({ type: 'adult' as const })),
    cabin_class: params.cabin ?? 'economy',
    return_offers: true,
    supplier_timeout: SUPPLIER_TIMEOUT_MS,
  });

  const observedAt = new Date().toISOString();
  return response.data.offers
    .map((offer) => mapDuffelOffer(offer, observedAt))
    .sort((a, b) => a.totalAmountMinor - b.totalAmountMinor);
};
