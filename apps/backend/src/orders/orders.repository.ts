import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import { DATABASE, type Database } from '../database/database.js';
import { orderEvents, orders, type NewOrderRow, type OrderRow, type OrderStatus } from '../database/schema.js';
import { statusesLeadingTo } from './order-state.js';

type OrderPatch = Partial<Pick<OrderRow, 'paymentTransactionId' | 'paymentMethod' | 'bookingReference' | 'providerOrderId'>>;

@Injectable()
export class OrdersRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  create(order: Omit<NewOrderRow, 'status'>): Promise<OrderRow> {
    return this.db.transaction(async (tx) => {
      const [created] = await tx.insert(orders).values({ ...order, status: 'awaiting_payment' }).returning();
      await tx.insert(orderEvents).values({ orderId: created!.id, fromStatus: null, toStatus: 'awaiting_payment' });
      return created!;
    });
  }

  async findByReference(reference: string): Promise<OrderRow | null> {
    const [order] = await this.db.select().from(orders).where(eq(orders.reference, reference));
    return order ?? null;
  }

  async events(orderId: string) {
    return this.db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId)).orderBy(orderEvents.createdAt);
  }

  /**
   * Mueve la orden a `to` solo si su estado actual lo permite, en una sola sentencia UPDATE … WHERE status IN (…).
   * Si dos procesos lo intentan a la vez (webhook y consulta del usuario), solo uno gana; el otro recibe null.
   */
  transition(reference: string, to: OrderStatus, patch: OrderPatch = {}, detail: Record<string, unknown> = {}): Promise<OrderRow | null> {
    return this.db.transaction(async (tx) => {
      const [current] = await tx.select({ status: orders.status }).from(orders).where(eq(orders.reference, reference));
      const from = statusesLeadingTo(to);
      if (!current || !from.includes(current.status)) return null;
      const [updated] = await tx
        .update(orders)
        .set({ ...patch, status: to, updatedAt: new Date() })
        .where(and(eq(orders.reference, reference), inArray(orders.status, from)))
        .returning();
      if (!updated) return null;
      await tx.insert(orderEvents).values({ orderId: updated.id, fromStatus: current.status, toStatus: to, detail });
      return updated;
    });
  }
}
