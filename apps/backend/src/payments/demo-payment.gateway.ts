import { randomUUID } from 'node:crypto';
import type { CheckoutRequest, PaymentGateway, PaymentTransaction } from './payment-gateway.js';

/**
 * Pasarela de DEMOSTRACIÓN (PAYMENT_PROVIDER=demo, nunca en producción): una página propia con botones
 * Aprobar y Rechazar reemplaza al checkout de Wompi, para probar el flujo completo sin llaves.
 */
export class DemoPaymentGateway implements PaymentGateway {
  readonly id = 'demo' as const;
  private readonly transactions = new Map<string, PaymentTransaction>();

  constructor(private readonly apiBaseUrl: string) {}

  /** El monto y el regreso se leen de la orden guardada, no de la URL, para que no se puedan alterar. */
  checkoutUrl({ reference }: CheckoutRequest) {
    return `${this.apiBaseUrl}/v1/payments/demo/checkout?reference=${encodeURIComponent(reference)}`;
  }

  async getTransaction(transactionId: string) {
    return this.transactions.get(transactionId) ?? null;
  }

  parseEvent() {
    return null;
  }

  /** Lo llama la página de demostración al elegir un resultado. */
  complete(reference: string, amountInCents: number, approved: boolean): PaymentTransaction {
    const transaction: PaymentTransaction = {
      id: `demo_tx_${randomUUID()}`,
      reference,
      status: approved ? 'APPROVED' : 'DECLINED',
      amountInCents,
      currency: 'COP',
      paymentMethodType: 'DEMO',
    };
    this.transactions.set(transaction.id, transaction);
    return transaction;
  }
}
