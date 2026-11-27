import {
  type DuffelOfferInput,
  mapDuffelOffer,
  parseAmountToMinor,
  parseIsoDurationToMinutes,
} from './duffelOfferMapper.js';

const bogMdeOffer: DuffelOfferInput = {
  id: 'off_0000TEST',
  total_amount: '189.40',
  total_currency: 'USD',
  expires_at: '2026-11-27T03:30:00Z',
  owner: { iata_code: 'AV', name: 'Avianca', logo_symbol_url: 'https://assets.duffel.com/img/airlines/AV.svg' },
  passengers: [{ id: 'pas_adulto', type: 'adult', age: null }],
  conditions: {
    refund_before_departure: { allowed: false, penalty_amount: null, penalty_currency: null },
    change_before_departure: { allowed: true, penalty_amount: '45.00', penalty_currency: 'USD' },
  },
  slices: [
    {
      duration: 'PT1H5M',
      fare_brand_name: 'Classic',
      segments: [
        {
          marketing_carrier: { iata_code: 'AV', name: 'Avianca' },
          operating_carrier: { name: 'Avianca' },
          aircraft: { name: 'Airbus A320' },
          duration: 'PT1H5M',
          marketing_carrier_flight_number: '9312',
          origin: { iata_code: 'BOG' },
          destination: { iata_code: 'MDE' },
          departing_at: '2026-12-15T07:00:00',
          arriving_at: '2026-12-15T08:05:00',
          passengers: [{ baggages: [{ type: 'carry_on', quantity: 1 }, { type: 'checked', quantity: 1 }] }],
        },
      ],
    },
  ],
};

describe('parseAmountToMinor', () => {
  it.each([
    ['189.40', 18940],
    ['189.4', 18940],
    ['459900', 45990000],
    ['0.07', 7],
    ['-12.50', -1250],
  ])('convierte %s en %i', (amount, expected) => {
    expect(parseAmountToMinor(amount)).toBe(expected);
  });
});

describe('parseIsoDurationToMinutes', () => {
  it.each([
    ['PT1H5M', 65],
    ['PT45M', 45],
    ['P1DT2H', 1560],
    [null, null],
    ['garbage', null],
  ])('convierte %s en %s', (duration, expected) => {
    expect(parseIsoDurationToMinutes(duration)).toBe(expected);
  });
});

describe('mapDuffelOffer', () => {
  it('normaliza una oferta BOG–MDE', () => {
    const offer = mapDuffelOffer(bogMdeOffer, '2026-11-27T03:00:00Z');

    expect(offer).toEqual({
      id: 'off_0000TEST',
      providerId: 'duffel',
      ownerAirline: 'AV',
      ownerAirlineName: 'Avianca',
      ownerLogoUrl: 'https://assets.duffel.com/img/airlines/AV.svg',
      totalAmountMinor: 18940,
      currency: 'USD',
      passengerCount: 1,
      passengers: [{ id: 'pas_adulto', type: 'adult' }],
      expiresAt: '2026-11-27T03:30:00Z',
      priceObservedAt: '2026-11-27T03:00:00Z',
      conditions: {
        refundBeforeDeparture: { allowed: false, penaltyMinor: null, penaltyCurrency: null },
        changeBeforeDeparture: { allowed: true, penaltyMinor: 4500, penaltyCurrency: 'USD' },
      },
      itineraries: [
        {
          durationMinutes: 65,
          fareBrandName: 'Classic',
          baggage: { carryOn: 1, checked: 1 },
          segments: [
            {
              marketingCarrier: 'AV',
              marketingCarrierName: 'Avianca',
              operatingCarrierName: 'Avianca',
              flightNumber: '9312',
              origin: 'BOG',
              destination: 'MDE',
              departureAt: '2026-12-15T07:00:00',
              arrivalAt: '2026-12-15T08:05:00',
              durationMinutes: 65,
              aircraftName: 'Airbus A320',
            },
          ],
        },
      ],
    });
  });
});

describe('mapDuffelOffer sin datos de tarifa', () => {
  it('deja en null lo que el proveedor no informa', () => {
    const { conditions: _conditions, ...withoutConditions } = bogMdeOffer;
    const offer = mapDuffelOffer(
      { ...withoutConditions, slices: bogMdeOffer.slices.map(({ fare_brand_name: _brand, ...slice }) => ({ ...slice, segments: slice.segments.map(({ passengers: _p, ...segment }) => segment) })) },
      '2026-11-27T03:00:00Z',
    );
    expect(offer.conditions).toEqual({ refundBeforeDeparture: null, changeBeforeDeparture: null });
    expect(offer.itineraries[0]).toMatchObject({ fareBrandName: null, baggage: { carryOn: null, checked: null } });
  });
});
