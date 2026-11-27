import { eq } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { createDatabase } from './database.js';
import { orderEvents, orders } from './schema.js';

describe('createDatabase (PGlite en memoria)', async () => {
  const handle = await createDatabase({ pgliteDir: 'memory://' });
  afterAll(() => handle.close());

  it('aplica las migraciones y guarda una orden con su historial', async () => {
    const [order] = await handle.db
      .insert(orders)
      .values({
        reference: 'HMS-TEST0001',
        status: 'awaiting_payment',
        providerId: 'demo',
        offerId: 'off_1',
        offerSnapshot: {},
        offerExpiresAt: new Date('2026-11-27T04:00:00Z'),
        passengers: [],
        contact: { email: 'a@b.co', phone: '+573001112233' },
        termsVersion: '2026-11',
        providerTotalMinor: 18940,
        providerCurrency: 'USD',
        fxRate: '4100',
        fxMarginPercent: '3',
        airfareCopCents: 79_981_600,
        serviceFeeCopCents: 3_000_000,
        totalCopCents: 82_981_600,
        paymentProvider: 'demo',
      })
      .returning();
    await handle.db.insert(orderEvents).values({ orderId: order!.id, fromStatus: null, toStatus: 'awaiting_payment' });

    const events = await handle.db.select().from(orderEvents).where(eq(orderEvents.orderId, order!.id));
    expect(events).toHaveLength(1);
    expect(order!.totalCopCents).toBe(82_981_600);
  });

  it('impide referencias duplicadas', async () => {
    const [existing] = await handle.db.select().from(orders);
    const { id: _id, ...copy } = existing!;
    await expect(handle.db.insert(orders).values(copy)).rejects.toThrow();
  });
});
