import type { Offer, OfferSlice, OfferSliceSegment } from '@duffel/api/types';

// Contrato de la API: el backend lo publica en OpenAPI y la web y el móvil lo consumen con core-api-client.
export type NormalizedSegment = {
  marketingCarrier: string;
  marketingCarrierName: string;
  operatingCarrierName: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureAt: string;
  arrivalAt: string;
  durationMinutes: number | null;
  aircraftName: string | null;
};

export type FareCondition = { allowed: boolean; penaltyMinor: number | null; penaltyCurrency: string | null } | null;

export type NormalizedItinerary = {
  durationMinutes: number | null;
  fareBrandName: string | null;
  /** Equipaje incluido por pasajero (null si el proveedor no lo informa). */
  baggage: { carryOn: number | null; checked: number | null };
  segments: NormalizedSegment[];
};

export type NormalizedFlightOffer = {
  id: string;
  providerId: 'duffel' | 'demo';
  ownerAirline: string;
  ownerAirlineName: string;
  ownerLogoUrl: string | null;
  totalAmountMinor: number;
  currency: string;
  passengerCount: number;
  /** Pasajeros de la oferta con el id que Duffel exige para crear la orden (TE-20). */
  passengers: { id: string; type: 'adult' | 'child' | 'infant' }[];
  expiresAt: string;
  priceObservedAt: string;
  conditions: { refundBeforeDeparture: FareCondition; changeBeforeDeparture: FareCondition };
  itineraries: NormalizedItinerary[];
};

type DuffelSegmentInput = Pick<
  OfferSliceSegment,
  | 'marketing_carrier_flight_number'
  | 'departing_at'
  | 'arriving_at'
  | 'duration'
> & {
  marketing_carrier: Pick<OfferSliceSegment['marketing_carrier'], 'iata_code' | 'name'>;
  operating_carrier: Pick<OfferSliceSegment['operating_carrier'], 'name'>;
  aircraft: Pick<OfferSliceSegment['aircraft'], 'name'> | null;
  origin: Pick<OfferSliceSegment['origin'], 'iata_code'>;
  destination: Pick<OfferSliceSegment['destination'], 'iata_code'>;
  passengers?: { baggages: { type: 'carry_on' | 'checked'; quantity: number }[] }[];
};

type DuffelConditionInput = { allowed: boolean; penalty_amount: string | null; penalty_currency: string | null } | null;

/** Solo los campos que usamos de una oferta de Duffel; una `Offer` completa del SDK es asignable a este tipo. */
export type DuffelOfferInput = Pick<Offer, 'id' | 'total_amount' | 'total_currency' | 'expires_at'> & {
  owner: Pick<Offer['owner'], 'iata_code' | 'name' | 'logo_symbol_url'>;
  passengers: { id?: string; type?: string | null; age?: number | null }[];
  conditions?: { refund_before_departure?: DuffelConditionInput; change_before_departure?: DuffelConditionInput };
  slices: (Pick<OfferSlice, 'duration'> & { fare_brand_name?: string | null; segments: DuffelSegmentInput[] })[];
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
  operatingCarrierName: segment.operating_carrier.name,
  flightNumber: segment.marketing_carrier_flight_number,
  origin: segment.origin.iata_code ?? '???',
  destination: segment.destination.iata_code ?? '???',
  departureAt: segment.departing_at,
  arrivalAt: segment.arriving_at,
  durationMinutes: parseIsoDurationToMinutes(segment.duration),
  aircraftName: segment.aircraft?.name ?? null,
});

/** Duffel marca a los adultos con type y a los menores con age: menos de 2 años es bebé. */
const passengerTypeOf = ({ type, age }: { type?: string | null; age?: number | null }): 'adult' | 'child' | 'infant' => {
  if (type === 'adult') return 'adult';
  if (type === 'infant_without_seat' || (age !== null && age !== undefined && age < 2)) return 'infant';
  if (type === 'child' || (age !== null && age !== undefined && age < 12)) return 'child';
  return 'adult';
};

const mapCondition = (condition: DuffelConditionInput | undefined): FareCondition =>
  condition
    ? {
        allowed: condition.allowed,
        penaltyMinor: condition.penalty_amount === null ? null : parseAmountToMinor(condition.penalty_amount),
        penaltyCurrency: condition.penalty_currency,
      }
    : null;

/** Equipaje del primer pasajero en el primer tramo: es el que la aerolínea aplica a toda la ruta de ese tramo. */
const mapBaggage = (segments: DuffelSegmentInput[]) => {
  const baggages = segments[0]?.passengers?.[0]?.baggages;
  if (!baggages) return { carryOn: null, checked: null };
  const count = (type: 'carry_on' | 'checked') =>
    baggages.filter((bag) => bag.type === type).reduce((sum, bag) => sum + bag.quantity, 0);
  return { carryOn: count('carry_on'), checked: count('checked') };
};

export const mapDuffelOffer = (offer: DuffelOfferInput, observedAt: string): NormalizedFlightOffer => ({
  id: offer.id,
  providerId: 'duffel',
  ownerAirline: offer.owner.iata_code ?? offer.owner.name,
  ownerAirlineName: offer.owner.name,
  ownerLogoUrl: offer.owner.logo_symbol_url ?? null,
  totalAmountMinor: parseAmountToMinor(offer.total_amount),
  currency: offer.total_currency,
  passengerCount: offer.passengers.length,
  passengers: offer.passengers.map((passenger, index) => ({
    id: passenger.id ?? `pasajero_${index + 1}`,
    type: passengerTypeOf(passenger),
  })),
  expiresAt: offer.expires_at,
  priceObservedAt: observedAt,
  conditions: {
    refundBeforeDeparture: mapCondition(offer.conditions?.refund_before_departure),
    changeBeforeDeparture: mapCondition(offer.conditions?.change_before_departure),
  },
  itineraries: offer.slices.map((slice) => ({
    durationMinutes: parseIsoDurationToMinutes(slice.duration),
    fareBrandName: slice.fare_brand_name ?? null,
    baggage: mapBaggage(slice.segments),
    segments: slice.segments.map(mapSegment),
  })),
});
