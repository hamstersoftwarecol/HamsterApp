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
  passengers: [{}],
  slices: [
    {
      duration: 'PT1H5M',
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
      expiresAt: '2026-11-27T03:30:00Z',
      priceObservedAt: '2026-11-27T03:00:00Z',
      itineraries: [
        {
          durationMinutes: 65,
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
