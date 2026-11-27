import { GoneException, UnprocessableEntityException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createDatabase } from '../database/database.js';
import type { FlightProvider } from '../flights/flight-provider.js';
import type { FlightOffer } from '../flights/flight-search.schema.js';
import type { FlightsService } from '../flights/flights.service.js';
import { DemoPaymentGateway } from '../payments/demo-payment.gateway.js';
import type { PaymentTransaction } from '../payments/payment-gateway.js';
import { OrdersRepository } from './orders.repository.js';
import type { CreateOrderRequest } from './orders.schema.js';
import { maskEmail, matchOfferPassengers, OrdersService } from './orders.service.js';

const offer = {
  id: 'off_1',
  providerId: 'demo',
  totalAmountMinor: 18940,
  currency: 'USD',
  passengers: [
    { id: 'pas_a', type: 'adult' },
    { id: 'pas_b', type: 'infant' },
  ],
  expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
} as unknown as FlightOffer;

const pricing = { offerTotalMinor: 18940, offerCurrency: 'USD', fxRate: 4100, fxMarginPercent: 3, airfareMinor: 79_983_700, serviceFeeMinor: 0, totalMinor: 79_983_700, currency: 'COP' as const };

const request: CreateOrderRequest = {
  offerId: 'off_1',
  passengers: [
    { type: 'adult', givenName: 'Ana', familyName: 'Ruiz', bornOn: '1990-05-01', gender: 'f' },
    { type: 'infant', givenName: 'Leo', familyName: 'Ruiz', bornOn: '2026-01-10', gender: 'm' },
  ],
  contact: { email: 'ana@correo.co', phone: '3001234567' },
  termsVersion: '2026-11',
  acceptedTerms: true,
};

describe('OrdersService (TE-22, TE-20)', async () => {
  const handle = await createDatabase({ pgliteDir: 'memory://' });
  afterAll(() => handle.close());

  const build = (getOffer: FlightsService['getOffer'] = async () => ({ offer, pricing, checkedAt: '' })) => {
    const createOrder = vi.fn<FlightProvider['createOrder']>(async () => ({ providerOrderId: 'ord_1', bookingReference: 'DEMOAB' }));
    const gateway = new DemoPaymentGateway('http://api.test');
    const service = new OrdersService(
      new OrdersRepository(handle.db),
      { getOffer } as FlightsService,
      { createOrder } as unknown as FlightProvider,
      gateway,
      { get: () => 'http://web.test' } as unknown as ConfigService,
    );
    return { service, gateway, createOrder };
  };

  it('crea la orden esperando pago, con el total en pesos y la URL de pago', async () => {
    const { service } = build();
    const order = await service.create(request);
    expect(order).toMatchObject({ status: 'awaiting_payment', pricing: { totalMinor: 79_983_700, currency: 'COP' }, contactEmail: 'an•@correo.co' });
    expect(order.reference).toMatch(/^HMS-[A-Z2-9]{8}$/);
    expect(order.checkoutUrl).toContain(`reference=${order.reference}`);
  });

  it('propaga 410 si la oferta venció', async () => {
    const { service } = build(async () => {
      throw new GoneException();
    });
    await expect(service.create(request)).rejects.toBeInstanceOf(GoneException);
  });

  it('pago aprobado: emite una sola vez aunque el evento llegue repetido y en paralelo', async () => {
    const { service, gateway, createOrder } = build();
    const { reference } = await service.create(request);
    const transaction = gateway.complete(reference, 79_983_700, true);
    await Promise.all([service.applyTransaction(transaction, 'event'), service.applyTransaction(transaction, 'event'), service.get(reference, transaction.id)]);
    const order = await service.get(reference);
    expect(order).toMatchObject({ status: 'issued', bookingReference: 'DEMOAB', paymentMethod: 'DEMO', checkoutUrl: null });
    expect(createOrder).toHaveBeenCalledTimes(1);
    expect(createOrder.mock.calls[0]![0]).toMatchObject({ amountMinor: 18940, currency: 'USD', passengers: [{ providerPassengerId: 'pas_a' }, { providerPassengerId: 'pas_b' }] });
  });

  it('no emite si el monto aprobado no coincide con la orden', async () => {
    const { service, createOrder } = build();
    const { reference } = await service.create(request);
    const tampered: PaymentTransaction = { id: 'tx_x', reference, status: 'APPROVED', amountInCents: 100, currency: 'COP', paymentMethodType: 'CARD' };
    await service.applyTransaction(tampered, 'event');
    expect((await service.get(reference)).status).toBe('payment_failed');
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('pago rechazado deja la orden fallida; si la aerolínea falla, queda para reembolso', async () => {
    const { service, gateway, createOrder } = build();
    const declined = await service.create(request);
    await service.applyTransaction(gateway.complete(declined.reference, 79_983_700, false), 'demo');
    expect((await service.get(declined.reference)).status).toBe('payment_failed');

    createOrder.mockRejectedValueOnce(new Error('offer_no_longer_available'));
    const failing = await service.create(request);
    await service.applyTransaction(gateway.complete(failing.reference, 79_983_700, true), 'demo');
    expect((await service.get(failing.reference)).status).toBe('issue_failed_refund_pending');
  });

  it('marca vencida una orden sin pago cuando pasa la hora de la oferta', async () => {
    const expiredOffer = { ...offer, expiresAt: new Date(Date.now() - 1000).toISOString() };
    const { service } = build(async () => ({ offer: expiredOffer, pricing, checkedAt: '' }));
    const { reference } = await service.create(request);
    expect(await service.get(reference)).toMatchObject({ status: 'expired', checkoutUrl: null });
  });
});

describe('matchOfferPassengers', () => {
  it('rechaza pasajeros que no coinciden con la oferta', () => {
    expect(() => matchOfferPassengers(offer, [request.passengers[0]!])).toThrow(UnprocessableEntityException);
    expect(() => matchOfferPassengers(offer, [request.passengers[0]!, request.passengers[0]!])).toThrow(UnprocessableEntityException);
  });
});

describe('maskEmail', () => {
  it('oculta el usuario del correo', () => expect(maskEmail('alejandra@correo.co')).toBe('al•••••••@correo.co'));
});
