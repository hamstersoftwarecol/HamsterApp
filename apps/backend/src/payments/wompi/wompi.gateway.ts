import type { ConfigService } from '@nestjs/config';
import {
  InvalidEventSignatureError,
  type CheckoutRequest,
  type PaymentGateway,
  type PaymentStatus,
  type PaymentTransaction,
} from '../payment-gateway.js';
import { checksumMatches, eventChecksum, integritySignature } from './wompi-signatures.js';

const CHECKOUT_URL = 'https://checkout.wompi.co/p/';
const API_BASE = { sandbox: 'https://sandbox.wompi.co/v1', production: 'https://production.wompi.co/v1' } as const;

type WompiTransaction = {
  id: string;
  reference: string;
  status: PaymentStatus;
  amount_in_cents: number;
  currency: string;
  payment_method_type?: string | null;
};

type WompiEvent = {
  event: string;
  data: { transaction?: WompiTransaction };
  signature: { properties: string[]; checksum: string };
  timestamp: number;
};

const toTransaction = (transaction: WompiTransaction): PaymentTransaction => ({
  id: transaction.id,
  reference: transaction.reference,
  status: transaction.status,
  amountInCents: transaction.amount_in_cents,
  currency: transaction.currency,
  paymentMethodType: transaction.payment_method_type ?? null,
});

const isWompiEvent = (body: unknown): body is WompiEvent => {
  const event = body as Partial<WompiEvent> | null;
  return Boolean(event && typeof event.event === 'string' && event.data && Array.isArray(event.signature?.properties) && event.timestamp);
};

export class WompiConfigError extends Error {
  constructor(key: string) {
    super(`Falta ${key} para cobrar con Wompi.`);
    this.name = 'WompiConfigError';
  }
}

/** Web Checkout de Wompi (HU-320/321/322): tarjeta, PSE y Nequi en la página alojada por Wompi. */
export class WompiGateway implements PaymentGateway {
  readonly id = 'wompi' as const;

  constructor(private readonly config: ConfigService) {}

  checkoutUrl({ reference, amountInCents, expiresAt, redirectUrl, customer }: CheckoutRequest) {
    const expirationTime = expiresAt.toISOString();
    const params = new URLSearchParams({
      'public-key': this.required('WOMPI_PUBLIC_KEY'),
      currency: 'COP',
      'amount-in-cents': String(amountInCents),
      reference,
      'signature:integrity': integritySignature({
        reference,
        amountInCents,
        currency: 'COP',
        expirationTime,
        integritySecret: this.required('WOMPI_INTEGRITY_SECRET'),
      }),
      'redirect-url': redirectUrl,
      'expiration-time': expirationTime,
      'customer-data:email': customer.email,
      'customer-data:full-name': customer.fullName,
      'customer-data:phone-number': customer.phone.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, ''),
      'customer-data:phone-number-prefix': '+57',
    });
    return `${CHECKOUT_URL}?${params.toString()}`;
  }

  async getTransaction(transactionId: string) {
    const response = await fetch(`${this.apiBase()}/transactions/${encodeURIComponent(transactionId)}`, {
      headers: { Authorization: `Bearer ${this.required('WOMPI_PRIVATE_KEY')}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Wompi respondió ${response.status} al consultar la transacción.`);
    const { data } = (await response.json()) as { data: WompiTransaction };
    return toTransaction(data);
  }

  parseEvent(body: unknown, checksumHeader: string | undefined) {
    if (!isWompiEvent(body)) throw new InvalidEventSignatureError();
    const received = checksumHeader ?? body.signature.checksum;
    const expected = eventChecksum(body, this.required('WOMPI_EVENTS_SECRET'));
    if (!received || !checksumMatches(expected, received)) throw new InvalidEventSignatureError();
    if (body.event !== 'transaction.updated' || !body.data.transaction) return null;
    return toTransaction(body.data.transaction);
  }

  private apiBase() {
    return this.config.get<string>('WOMPI_ENV') === 'production' ? API_BASE.production : API_BASE.sandbox;
  }

  private required(key: string) {
    const value = this.config.get<string>(key);
    if (!value) throw new WompiConfigError(key);
    return value;
  }
}
