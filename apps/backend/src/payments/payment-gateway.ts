export type PaymentStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR';

/** Transacción tal como la reporta la pasarela, ya verificada (firma del evento o consulta con llave privada). */
export type PaymentTransaction = {
  id: string;
  reference: string;
  status: PaymentStatus;
  amountInCents: number;
  currency: string;
  paymentMethodType: string | null;
};

export type CheckoutRequest = {
  reference: string;
  amountInCents: number;
  /** El checkout vence con la oferta: después, la aerolínea podría no sostener el precio. */
  expiresAt: Date;
  redirectUrl: string;
  customer: { email: string; fullName: string; phone: string };
};

export type PaymentGateway = {
  readonly id: 'wompi' | 'demo';
  checkoutUrl: (request: CheckoutRequest) => string;
  getTransaction: (transactionId: string) => Promise<PaymentTransaction | null>;
  /** Devuelve la transacción de un evento con firma válida, o null si el evento no es de transacciones. */
  parseEvent: (body: unknown, checksumHeader: string | undefined) => PaymentTransaction | null;
};

export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');

export class InvalidEventSignatureError extends Error {
  constructor() {
    super('La firma del evento no es válida.');
    this.name = 'InvalidEventSignatureError';
  }
}
