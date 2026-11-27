import { z } from 'zod';
import { ORDER_STATUSES } from '../database/schema.js';
import { flightOfferSchema } from '../flights/flight-search.schema.js';

const name = z.string().trim().regex(/^[\p{L}][\p{L}' -]{0,39}$/u, 'Nombre inválido.');

export const createOrderRequestSchema = z.object({
  offerId: z.string().regex(/^[A-Za-z0-9_]{3,80}$/),
  /** En el orden adultos, niños, bebés, como los arma el checkout. */
  passengers: z
    .array(
      z.object({
        type: z.enum(['adult', 'child', 'infant']),
        givenName: name,
        familyName: name,
        bornOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        gender: z.enum(['f', 'm']),
        documentNumber: z.string().regex(/^[A-Za-z0-9]{5,20}$/).nullable().optional(),
      }),
    )
    .min(1)
    .max(9),
  contact: z.object({ email: z.email(), phone: z.string().regex(/^\+?[\d\s()-]{7,20}$/) }),
  termsVersion: z.string().min(1).max(40),
  acceptedTerms: z.literal(true, { error: 'Debes aceptar las condiciones.' }),
});

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;

export const orderResponseSchema = z.object({
  reference: z.string(),
  status: z.enum(ORDER_STATUSES),
  offer: flightOfferSchema,
  pricing: z.object({ airfareMinor: z.int(), serviceFeeMinor: z.int(), totalMinor: z.int(), currency: z.literal('COP') }),
  passengers: z.array(z.object({ type: z.enum(['adult', 'child', 'infant']), fullName: z.string() })),
  /** Correo enmascarado: la consulta por referencia no exige sesión todavía. */
  contactEmail: z.string(),
  offerExpiresAt: z.string(),
  /** Página de pago de Wompi; solo mientras la orden espera pago y la oferta no ha vencido. */
  checkoutUrl: z.string().nullable(),
  paymentMethod: z.string().nullable(),
  bookingReference: z.string().nullable(),
  isDemo: z.boolean(),
});

export type OrderResponse = z.infer<typeof orderResponseSchema>;
