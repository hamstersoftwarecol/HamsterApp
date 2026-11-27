import type { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InvalidEventSignatureError } from '../payment-gateway.js';
import { eventChecksum, integritySignature } from './wompi-signatures.js';
import { WompiConfigError, WompiGateway } from './wompi.gateway.js';

// Valores inventados para la prueba; no son llaves reales.
const env: Record<string, string> = {
  WOMPI_PUBLIC_KEY: 'pub_test_prueba',
  WOMPI_PRIVATE_KEY: 'prv_test_prueba',
  WOMPI_INTEGRITY_SECRET: 'test_integrity_prueba',
  WOMPI_EVENTS_SECRET: 'test_events_prueba',
};
const gatewayWith = (values = env) => new WompiGateway({ get: (key: string) => values[key] } as unknown as ConfigService);

const transaction = { id: '1234-1610641025-49201', reference: 'HMS-ABC12345', status: 'APPROVED', amount_in_cents: 82_983_700, currency: 'COP', payment_method_type: 'NEQUI' };
const signedEvent = (overrides: Partial<{ event: string; secret: string }> = {}) => {
  const body = {
    event: overrides.event ?? 'transaction.updated',
    data: { transaction },
    signature: { properties: ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'], checksum: '' },
    timestamp: 1530291411,
  };
  body.signature.checksum = eventChecksum(body, overrides.secret ?? env.WOMPI_EVENTS_SECRET!).toUpperCase();
  return body;
};

afterEach(() => vi.unstubAllGlobals());

describe('WompiGateway', () => {
  it('arma la URL del Web Checkout con firma de integridad que incluye el vencimiento', () => {
    const expiresAt = new Date('2026-11-27T04:00:00.000Z');
    const url = new URL(
      gatewayWith().checkoutUrl({
        reference: 'HMS-ABC12345',
        amountInCents: 82_983_700,
        expiresAt,
        redirectUrl: 'http://localhost:3000/pago/resultado?referencia=HMS-ABC12345',
        customer: { email: 'ana@correo.co', fullName: 'Ana Ruiz', phone: '+57 300 123 4567' },
      }),
    );
    expect(url.origin + url.pathname).toBe('https://checkout.wompi.co/p/');
    expect(url.searchParams.get('expiration-time')).toBe('2026-11-27T04:00:00.000Z');
    expect(url.searchParams.get('customer-data:phone-number')).toBe('3001234567');
    expect(url.searchParams.get('signature:integrity')).toBe(
      integritySignature({ reference: 'HMS-ABC12345', amountInCents: 82_983_700, currency: 'COP', expirationTime: '2026-11-27T04:00:00.000Z', integritySecret: 'test_integrity_prueba' }),
    );
    expect(url.toString()).not.toContain('test_integrity_prueba');
  });

  it('acepta un evento con checksum válido y lo normaliza', () => {
    expect(gatewayWith().parseEvent(signedEvent(), undefined)).toEqual({
      id: transaction.id,
      reference: 'HMS-ABC12345',
      status: 'APPROVED',
      amountInCents: 82_983_700,
      currency: 'COP',
      paymentMethodType: 'NEQUI',
    });
  });

  it('rechaza un evento firmado con otro secreto o con el monto alterado', () => {
    expect(() => gatewayWith().parseEvent(signedEvent({ secret: 'otro' }), undefined)).toThrow(InvalidEventSignatureError);
    const tampered = signedEvent();
    tampered.data.transaction = { ...transaction, amount_in_cents: 100 };
    expect(() => gatewayWith().parseEvent(tampered, undefined)).toThrow(InvalidEventSignatureError);
    expect(() => gatewayWith().parseEvent({ hola: 1 }, undefined)).toThrow(InvalidEventSignatureError);
  });

  it('ignora eventos válidos que no son de transacciones', () => {
    expect(gatewayWith().parseEvent(signedEvent({ event: 'nequi_token.updated' }), undefined)).toBeNull();
  });

  it('consulta la transacción con la llave privada en el sandbox', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: transaction }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(gatewayWith().getTransaction(transaction.id)).resolves.toMatchObject({ status: 'APPROVED' });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://sandbox.wompi.co/v1/transactions/1234-1610641025-49201',
      expect.objectContaining({ headers: { Authorization: 'Bearer prv_test_prueba' } }),
    );
  });

  it('falla con un error claro si falta configuración', () => {
    expect(() => gatewayWith({}).parseEvent(signedEvent(), undefined)).toThrow(WompiConfigError);
  });
});
