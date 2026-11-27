import { describe, expect, it } from 'vitest';
import { buildDuffelOrderRequest, toE164, type CreateProviderOrderInput } from './duffelOrderRequest.js';

const base = (passengers: CreateProviderOrderInput['passengers']): CreateProviderOrderInput => ({
  offerId: 'off_1',
  reference: 'HMS-ABC12345',
  amountMinor: 18940,
  currency: 'USD',
  passengers,
  contact: { email: 'ana@correo.co', phone: '300 123 4567' },
});

const adult = { providerPassengerId: 'pas_a', type: 'adult' as const, givenName: 'Ana', familyName: 'Ruiz', bornOn: '1990-05-01', gender: 'f' as const, documentNumber: null };
const infant = { ...adult, providerPassengerId: 'pas_b', type: 'infant' as const, givenName: 'Leo', bornOn: '2026-01-10', gender: 'm' as const };

describe('buildDuffelOrderRequest (TE-20)', () => {
  it('arma una orden instantánea pagada con saldo, con título y teléfono E.164', () => {
    const request = buildDuffelOrderRequest(base([adult]));
    expect(request).toMatchObject({
      type: 'instant',
      selected_offers: ['off_1'],
      payments: [{ type: 'balance', amount: '189.40', currency: 'USD' }],
      metadata: { hamsterapp_reference: 'HMS-ABC12345' },
    });
    expect(request.passengers[0]).toMatchObject({ id: 'pas_a', title: 'ms', gender: 'f', phone_number: '+573001234567' });
  });

  it('asigna cada bebé a un adulto', () => {
    const request = buildDuffelOrderRequest(base([adult, infant]));
    expect(request.passengers[0]).toMatchObject({ infant_passenger_id: 'pas_b' });
    expect(request.passengers[1]).toMatchObject({ title: 'mr' });
    expect(request.passengers[1]).not.toHaveProperty('infant_passenger_id');
  });

  it('rechaza más bebés que adultos', () => {
    expect(() => buildDuffelOrderRequest(base([infant]))).toThrow();
  });
});

describe('toE164', () => {
  it.each([
    ['3001234567', '+573001234567'],
    ['573001234567', '+573001234567'],
    ['+1 415 555 0100', '+14155550100'],
  ])('%s → %s', (input, expected) => expect(toE164(input)).toBe(expected));
});
