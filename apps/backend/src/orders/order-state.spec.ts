import { describe, expect, it } from 'vitest';
import { canTransition, statusesLeadingTo } from './order-state.js';

describe('máquina de estados de la orden (TE-22)', () => {
  it('permite el camino feliz', () => {
    expect(canTransition('awaiting_payment', 'payment_approved')).toBe(true);
    expect(canTransition('payment_approved', 'issuing')).toBe(true);
    expect(canTransition('issuing', 'issued')).toBe(true);
  });

  it('no emite dos veces ni revive una orden emitida', () => {
    expect(canTransition('issuing', 'issuing')).toBe(false);
    expect(canTransition('issued', 'payment_approved')).toBe(false);
    expect(canTransition('awaiting_payment', 'issuing')).toBe(false);
  });

  it('acepta un pago aprobado que llega con la oferta ya vencida', () => {
    expect(statusesLeadingTo('payment_approved')).toEqual(['awaiting_payment', 'expired']);
  });
});
