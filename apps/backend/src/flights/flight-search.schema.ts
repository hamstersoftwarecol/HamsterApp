import { z } from 'zod';

const iata = z.string().regex(/^[A-Z]{3}$/, 'Debe ser un código IATA de 3 letras en mayúscula.');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Debe tener el formato AAAA-MM-DD.');

const legSchema = z.object({ origin: iata, destination: iata, date: isoDate });

/** Entrada de POST /v1/flights/search. Mismas reglas que la validación del formulario (HU-001, HU-006). */
export const flightSearchRequestSchema = z
  .object({
    tripType: z.enum(['round_trip', 'one_way']),
    legs: z.array(legSchema).min(1).max(2),
    passengers: z.object({
      adults: z.int().min(1).max(9),
      children: z.int().min(0).max(8),
      infants: z.int().min(0).max(4),
    }),
    cabin: z.enum(['economy', 'premium_economy', 'business', 'first']),
  })
  .superRefine((query, ctx) => {
    const { adults, children, infants } = query.passengers;
    if (adults + children + infants > 9) ctx.addIssue({ code: 'custom', path: ['passengers'], message: 'Máximo 9 pasajeros por reserva.' });
    if (infants > adults) ctx.addIssue({ code: 'custom', path: ['passengers', 'infants'], message: 'Cada bebé debe viajar con un adulto.' });
    if (query.tripType === 'round_trip' && query.legs.length !== 2) ctx.addIssue({ code: 'custom', path: ['legs'], message: 'Ida y vuelta necesita 2 tramos.' });
    if (query.tripType === 'one_way' && query.legs.length !== 1) ctx.addIssue({ code: 'custom', path: ['legs'], message: 'Solo ida necesita 1 tramo.' });
    query.legs.forEach((leg, index) => {
      if (leg.origin === leg.destination) ctx.addIssue({ code: 'custom', path: ['legs', index], message: 'El origen y el destino no pueden ser iguales.' });
      const previous = query.legs[index - 1];
      if (previous && leg.date < previous.date) ctx.addIssue({ code: 'custom', path: ['legs', index, 'date'], message: 'Las fechas deben ir en orden.' });
    });
  });

export type FlightSearchRequest = z.infer<typeof flightSearchRequestSchema>;

const providerIdSchema = z.enum(['duffel', 'demo']).describe("'demo' son datos de demostración, no precios reales.");

const segmentSchema = z.object({
  marketingCarrier: z.string(),
  marketingCarrierName: z.string(),
  operatingCarrierName: z.string(),
  flightNumber: z.string(),
  origin: z.string(),
  destination: z.string(),
  departureAt: z.string().describe('Hora local del aeropuerto, ISO 8601 sin zona.'),
  arrivalAt: z.string(),
  durationMinutes: z.int().nullable(),
  aircraftName: z.string().nullable(),
});

const fareConditionSchema = z
  .object({ allowed: z.boolean(), penaltyMinor: z.int().nullable(), penaltyCurrency: z.string().nullable() })
  .nullable()
  .describe('null si la aerolínea no informa la condición.');

const itinerarySchema = z.object({
  durationMinutes: z.int().nullable(),
  fareBrandName: z.string().nullable().describe('Nombre comercial de la tarifa (p. ej. Basic, Classic, Flex).'),
  baggage: z.object({ carryOn: z.int().nullable(), checked: z.int().nullable() }).describe('Equipaje incluido por pasajero.'),
  segments: z.array(segmentSchema),
});

export const flightOfferSchema = z.object({
  id: z.string(),
  providerId: providerIdSchema,
  ownerAirline: z.string(),
  ownerAirlineName: z.string(),
  ownerLogoUrl: z.string().nullable(),
  totalAmountMinor: z.int().describe('Total de la oferta en unidades menores (centavos) de `currency`, impuestos incluidos.'),
  currency: z.string(),
  passengerCount: z.int().describe('Pasajeros que cubre el total.'),
  passengers: z.array(z.object({ id: z.string(), type: z.enum(['adult', 'child', 'infant']) })),
  expiresAt: z.string(),
  priceObservedAt: z.string(),
  conditions: z.object({ refundBeforeDeparture: fareConditionSchema, changeBeforeDeparture: fareConditionSchema }),
  itineraries: z.array(itinerarySchema),
});

export type FlightOffer = z.infer<typeof flightOfferSchema>;

export const offerDetailResponseSchema = z.object({
  offer: flightOfferSchema,
  pricing: z
    .object({
      offerTotalMinor: z.int().describe('Lo que cobra la aerolínea, impuestos incluidos, en su moneda.'),
      offerCurrency: z.string(),
      fxRate: z.number().describe('Pesos por unidad de la moneda de la oferta.'),
      fxMarginPercent: z.number(),
      airfareMinor: z.int().describe('Tiquete en centavos de peso, con margen cambiario.'),
      serviceFeeMinor: z.int().describe('Cargo de servicio de HamsterApp en centavos de peso.'),
      totalMinor: z.int().describe('Lo que se cobra con Wompi, en centavos de peso.'),
      currency: z.literal('COP'),
    })
    .describe('Cotización en pesos (TE-25).'),
  checkedAt: z.string().describe('Cuándo se confirmó el precio con el proveedor (HU-300).'),
});

export type OfferDetailResponse = z.infer<typeof offerDetailResponseSchema>;

export const flightSearchResponseSchema = z.object({
  offers: z.array(flightOfferSchema),
  meta: z.object({
    providerId: providerIdSchema,
    cached: z.boolean().describe('true si la respuesta salió de la caché (TE-06).'),
    searchedAt: z.string(),
    latencyMs: z.int().describe('Tiempo de la búsqueda en el proveedor; 0 si salió de la caché.'),
  }),
});

export type FlightSearchResponse = z.infer<typeof flightSearchResponseSchema>;
