import type { Offer, OfferSlice, OfferSliceSegment } from '@duffel/api/types';

// Espejo de FlightOffer en packages/core-types. Se unifica cuando el backend consuma core-types (TE-05).
export type NormalizedSegment = {
  marketingCarrier: string;
  marketingCarrierName: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureAt: string;
  arrivalAt: string;
};

export type NormalizedFlightOffer = {
  id: string;
  providerId: 'duffel';
  ownerAirline: string;
  totalAmountMinor: number;
  currency: string;
  expiresAt: string;
  priceObservedAt: string;
  itineraries: { durationMinutes: number | null; segments: NormalizedSegment[] }[];
};

type DuffelSegmentInput = Pick<
  OfferSliceSegment,
  | 'marketing_carrier_flight_number'
  | 'departing_at'
  | 'arriving_at'
> & {
  marketing_carrier: Pick<OfferSliceSegment['marketing_carrier'], 'iata_code' | 'name'>;
  origin: Pick<OfferSliceSegment['origin'], 'iata_code'>;
  destination: Pick<OfferSliceSegment['destination'], 'iata_code'>;
};

/** Solo los campos que usamos de una oferta de Duffel; una `Offer` completa del SDK es asignable a este tipo. */
export type DuffelOfferInput = Pick<Offer, 'id' | 'total_amount' | 'total_currency' | 'expires_at'> & {
  owner: Pick<Offer['owner'], 'iata_code' | 'name'>;
  slices: (Pick<OfferSlice, 'duration'> & { segments: DuffelSegmentInput[] })[];
};

/** "459900.5" → 45990050. Evita errores de coma flotante al pasar a unidades menores. */
export const parseAmountToMinor = (amount: string): number => {
  const [whole = '0', fraction = ''] = amount.trim().split('.');
  const cents = (fraction + '00').slice(0, 2);
  const sign = whole.startsWith('-') ? -1 : 1;
  return sign * (Math.abs(Number(whole)) * 100 + Number(cents));
};

const ISO_DURATION = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/;

/** Duración ISO 8601 de Duffel ("PT1H5M", "P1DT2H") a minutos. */
export const parseIsoDurationToMinutes = (duration: string | null): number | null => {
  if (!duration) return null;
  const match = ISO_DURATION.exec(duration);
  if (!match) return null;
  const [, days = '0', hours = '0', minutes = '0'] = match;
  return Number(days) * 1440 + Number(hours) * 60 + Number(minutes);
};

const mapSegment = (segment: DuffelSegmentInput): NormalizedSegment => ({
  marketingCarrier: segment.marketing_carrier.iata_code ?? '??',
  marketingCarrierName: segment.marketing_carrier.name,
  flightNumber: segment.marketing_carrier_flight_number,
  origin: segment.origin.iata_code ?? '???',
  destination: segment.destination.iata_code ?? '???',
  departureAt: segment.departing_at,
  arrivalAt: segment.arriving_at,
});

export const mapDuffelOffer = (offer: DuffelOfferInput, observedAt: string): NormalizedFlightOffer => ({
  id: offer.id,
  providerId: 'duffel',
  ownerAirline: offer.owner.iata_code ?? offer.owner.name,
  totalAmountMinor: parseAmountToMinor(offer.total_amount),
  currency: offer.total_currency,
  expiresAt: offer.expires_at,
  priceObservedAt: observedAt,
  itineraries: offer.slices.map((slice) => ({
    durationMinutes: parseIsoDurationToMinutes(slice.duration),
    segments: slice.segments.map(mapSegment),
  })),
});
