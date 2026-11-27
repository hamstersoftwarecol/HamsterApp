import { bigint, index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** Estados de la orden (TE-22). Las transiciones válidas están en orders/order-state.ts. */
export const ORDER_STATUSES = [
  'awaiting_payment',
  'payment_failed',
  'payment_approved',
  'issuing',
  'issued',
  'issue_failed_refund_pending',
  'expired',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type StoredPassenger = {
  providerPassengerId: string;
  type: 'adult' | 'child' | 'infant';
  givenName: string;
  familyName: string;
  bornOn: string;
  gender: 'f' | 'm';
  documentNumber: string | null;
};

export type StoredContact = { email: string; phone: string };

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Referencia pública y de Wompi, p. ej. HMS-7Q2K9XA4. */
    reference: text('reference').notNull().unique(),
    status: text('status').$type<OrderStatus>().notNull(),
    providerId: text('provider_id').notNull(),
    offerId: text('offer_id').notNull(),
    offerSnapshot: jsonb('offer_snapshot').notNull(),
    offerExpiresAt: timestamp('offer_expires_at', { withTimezone: true }).notNull(),
    passengers: jsonb('passengers').$type<StoredPassenger[]>().notNull(),
    contact: jsonb('contact').$type<StoredContact>().notNull(),
    termsVersion: text('terms_version').notNull(),
    /** Lo que cobra la aerolínea, en su moneda. */
    providerTotalMinor: bigint('provider_total_minor', { mode: 'number' }).notNull(),
    providerCurrency: text('provider_currency').notNull(),
    /** Cotización TE-25: tasa y margen usados, para auditoría. */
    fxRate: text('fx_rate').notNull(),
    fxMarginPercent: text('fx_margin_percent').notNull(),
    airfareCopCents: bigint('airfare_cop_cents', { mode: 'number' }).notNull(),
    serviceFeeCopCents: bigint('service_fee_cop_cents', { mode: 'number' }).notNull(),
    totalCopCents: bigint('total_cop_cents', { mode: 'number' }).notNull(),
    paymentProvider: text('payment_provider').notNull(),
    paymentTransactionId: text('payment_transaction_id'),
    paymentMethod: text('payment_method'),
    bookingReference: text('booking_reference'),
    providerOrderId: text('provider_order_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('orders_status_idx').on(table.status)],
);

/** Historial de cada cambio de estado: permite reconstruir y recuperar una orden tras una caída (TE-22). */
export const orderEvents = pgTable(
  'order_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id),
    fromStatus: text('from_status').$type<OrderStatus | null>(),
    toStatus: text('to_status').$type<OrderStatus>().notNull(),
    detail: jsonb('detail').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('order_events_order_idx').on(table.orderId)],
);

export type OrderRow = typeof orders.$inferSelect;
export type NewOrderRow = typeof orders.$inferInsert;
