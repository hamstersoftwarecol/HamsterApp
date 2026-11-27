import type { CreateOrder } from '@duffel/api/types';

export type OrderPassengerInput = {
  providerPassengerId: string;
  type: 'adult' | 'child' | 'infant';
  givenName: string;
  familyName: string;
  bornOn: string;
  gender: 'f' | 'm';
  documentNumber: string | null;
};

export type CreateProviderOrderInput = {
  offerId: string;
  reference: string;
  amountMinor: number;
  currency: string;
  passengers: OrderPassengerInput[];
  contact: { email: string; phone: string };
};

/** Duffel exige teléfono E.164; el checkout acepta celulares colombianos sin indicativo. */
export const toE164 = (phone: string) => {
  const digits = phone.replace(/[\s()-]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('57') && digits.length === 12) return `+${digits}`;
  return `+57${digits}`;
};

const toDecimal = (amountMinor: number) => (amountMinor / 100).toFixed(2);

/**
 * Orden instantánea pagada con el saldo de HamsterApp en Duffel (TE-20). Cada bebé viaja en brazos
 * de un adulto distinto, en orden; el total debe coincidir con el de la oferta o Duffel la rechaza.
 */
export const buildDuffelOrderRequest = (input: CreateProviderOrderInput): CreateOrder => {
  const adults = input.passengers.filter((passenger) => passenger.type === 'adult');
  const infants = input.passengers.filter((passenger) => passenger.type === 'infant');
  if (infants.length > adults.length) throw new Error('Cada bebé debe viajar con un adulto.');
  const responsibleAdult = new Map(infants.map((infant, index) => [adults[index]!.providerPassengerId, infant.providerPassengerId]));

  return {
    type: 'instant',
    selected_offers: [input.offerId],
    passengers: input.passengers.map((passenger) => {
      const infantId = responsibleAdult.get(passenger.providerPassengerId);
      return {
        id: passenger.providerPassengerId,
        given_name: passenger.givenName,
        family_name: passenger.familyName,
        born_on: passenger.bornOn,
        gender: passenger.gender,
        title: passenger.gender === 'f' ? 'ms' : 'mr',
        email: input.contact.email,
        phone_number: toE164(input.contact.phone),
        ...(infantId ? { infant_passenger_id: infantId } : {}),
      };
    }),
    payments: [{ type: 'balance', amount: toDecimal(input.amountMinor), currency: input.currency }],
    metadata: { hamsterapp_reference: input.reference },
  } as CreateOrder;
};
