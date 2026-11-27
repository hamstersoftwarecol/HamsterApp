import type { OrderStatus } from '../database/schema.js';

/**
 * Transiciones válidas de una orden (TE-22). Un pago aprobado puede llegar después de vencida la oferta:
 * se acepta igual, y si la aerolínea ya no emite, la orden queda para reembolso.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  awaiting_payment: ['payment_approved', 'payment_failed', 'expired'],
  expired: ['payment_approved'],
  payment_failed: [],
  payment_approved: ['issuing'],
  issuing: ['issued', 'issue_failed_refund_pending'],
  issued: [],
  issue_failed_refund_pending: [],
};

export const canTransition = (from: OrderStatus, to: OrderStatus) => ORDER_TRANSITIONS[from].includes(to);

/** Estados desde los que se puede llegar a `to`: la condición WHERE de la actualización atómica. */
export const statusesLeadingTo = (to: OrderStatus): OrderStatus[] =>
  (Object.keys(ORDER_TRANSITIONS) as OrderStatus[]).filter((from) => canTransition(from, to));
