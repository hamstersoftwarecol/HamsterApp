import { afterAll, describe, expect, it } from 'vitest';
import { createDatabase } from '../database/database.js';
import { OrdersRepository } from './orders.repository.js';

const draft = (reference: string) => ({
  reference,
  providerId: 'demo',
  offerId: 'off_1',
  offerSnapshot: {},
  offerExpiresAt: new Date(Date.now() + 60_000),
  passengers: [],
  contact: { email: 'a@b.co', phone: '3001112233' },
  termsVersion: '2026-11',
  providerTotalMinor: 18940,
  providerCurrency: 'USD',
  fxRate: '4100',
  fxMarginPercent: '3',
  airfareCopCents: 79_983_700,
  serviceFeeCopCents: 0,
  totalCopCents: 79_983_700,
  paymentProvider: 'demo',
});

describe('OrdersRepository', async () => {
  const handle = await createDatabase({ pgliteDir: 'memory://' });
  const repository = new OrdersRepository(handle.db);
  afterAll(() => handle.close());

  it('crea la orden esperando pago y registra cada transición', async () => {
    const order = await repository.create(draft('HMS-REPO0001'));
    expect(order.status).toBe('awaiting_payment');
    await repository.transition('HMS-REPO0001', 'payment_approved', { paymentTransactionId: 'tx_1' }, { source: 'test' });
    const events = await repository.events(order.id);
    expect(events.map((event) => event.toStatus)).toEqual(['awaiting_payment', 'payment_approved']);
    expect(events[1]).toMatchObject({ fromStatus: 'awaiting_payment', detail: { source: 'test' } });
  });

  it('solo una de dos emisiones simultáneas gana la transición a issuing', async () => {
    await repository.create(draft('HMS-REPO0002'));
    await repository.transition('HMS-REPO0002', 'payment_approved');
    const results = await Promise.all([repository.transition('HMS-REPO0002', 'issuing'), repository.transition('HMS-REPO0002', 'issuing')]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it('rechaza transiciones inválidas', async () => {
    await repository.create(draft('HMS-REPO0003'));
    expect(await repository.transition('HMS-REPO0003', 'issued')).toBeNull();
    expect(await repository.transition('HMS-NOEXISTE', 'expired')).toBeNull();
  });
});
