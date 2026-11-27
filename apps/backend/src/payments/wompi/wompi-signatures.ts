import { createHash, timingSafeEqual } from 'node:crypto';

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');

/**
 * Firma de integridad del Web Checkout: SHA256(referencia + monto en centavos + moneda + [vencimiento] + secreto).
 * Se calcula solo en el servidor: el secreto nunca llega al navegador.
 */
export const integritySignature = (input: {
  reference: string;
  amountInCents: number;
  currency: string;
  expirationTime?: string;
  integritySecret: string;
}) => sha256(`${input.reference}${input.amountInCents}${input.currency}${input.expirationTime ?? ''}${input.integritySecret}`);

const valueAtPath = (data: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>((value, key) => (value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined), data);

/** Checksum de un evento: valores de signature.properties (rutas dentro de data), luego timestamp, luego el secreto de eventos. */
const asText = (value: unknown) => (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? String(value) : '');

export const eventChecksum = (event: { data: unknown; signature: { properties: string[] }; timestamp: number | string }, eventsSecret: string) =>
  sha256(`${event.signature.properties.map((path) => asText(valueAtPath(event.data, path))).join('')}${event.timestamp}${eventsSecret}`);

/** Compara sin filtrar tiempos y sin importar mayúsculas: Wompi envía el checksum en mayúsculas. */
export const checksumMatches = (expected: string, received: string) => {
  const a = Buffer.from(expected.toUpperCase());
  const b = Buffer.from(received.toUpperCase());
  return a.length === b.length && timingSafeEqual(a, b);
};
