import { randomInt } from 'node:crypto';
import { Inject, Injectable, Logger, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { OrderRow, StoredPassenger } from '../database/schema.js';
import { FLIGHT_PROVIDER, type FlightProvider } from '../flights/flight-provider.js';
import type { FlightOffer } from '../flights/flight-search.schema.js';
import { FlightsService } from '../flights/flights.service.js';
import { PAYMENT_GATEWAY, type PaymentGateway, type PaymentTransaction } from '../payments/payment-gateway.js';
import type { CreateOrderRequest, OrderResponse } from './orders.schema.js';
import { OrdersRepository } from './orders.repository.js';

const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const FAILED_PAYMENT_STATUSES = new Set(['DECLINED', 'VOIDED', 'ERROR']);

/** Referencia pública y de Wompi: HMS- y 8 caracteres sin 0/O ni 1/I para dictarla sin errores. */
export const newOrderReference = () => `HMS-${Array.from({ length: 8 }, () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]).join('')}`;

export const maskEmail = (email: string) => {
  const [user = '', domain = ''] = email.split('@');
  return `${user.slice(0, 2)}${'•'.repeat(Math.max(1, user.length - 2))}@${domain}`;
};

/** Empareja cada pasajero del checkout con el id que Duffel asignó a ese tipo de pasajero en la oferta (TE-20). */
export const matchOfferPassengers = (offer: Pick<FlightOffer, 'passengers'>, passengers: CreateOrderRequest['passengers']): StoredPassenger[] => {
  const available = { adult: [] as string[], child: [] as string[], infant: [] as string[] };
  for (const passenger of offer.passengers) available[passenger.type].push(passenger.id);
  const matched = passengers.map((passenger) => {
    const providerPassengerId = available[passenger.type].shift();
    if (!providerPassengerId) throw new UnprocessableEntityException('Los pasajeros no coinciden con la oferta. Vuelve a buscar el vuelo.');
    return { ...passenger, providerPassengerId, documentNumber: passenger.documentNumber ?? null };
  });
  if (Object.values(available).some((ids) => ids.length > 0)) {
    throw new UnprocessableEntityException('Faltan datos de pasajeros para esta oferta.');
  }
  return matched;
};

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);
  private readonly webBaseUrl: string;

  constructor(
    @Inject(OrdersRepository) private readonly orders: OrdersRepository,
    @Inject(FlightsService) private readonly flights: FlightsService,
    @Inject(FLIGHT_PROVIDER) private readonly provider: FlightProvider,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    @Inject(ConfigService) config: ConfigService,
  ) {
    this.webBaseUrl = (config.get<string>('WEB_BASE_URL') ?? 'http://localhost:3000').replace(/\/$/, '');
  }

  /** TE-22: revalida la oferta, congela el precio en pesos y deja la orden esperando el pago. */
  async create(input: CreateOrderRequest): Promise<OrderResponse> {
    const { offer, pricing } = await this.flights.getOffer(input.offerId);
    const passengers = matchOfferPassengers(offer, input.passengers);
    const order = await this.orders.create({
      reference: newOrderReference(),
      providerId: offer.providerId,
      offerId: offer.id,
      offerSnapshot: offer,
      offerExpiresAt: new Date(offer.expiresAt),
      passengers,
      contact: input.contact,
      termsVersion: input.termsVersion,
      providerTotalMinor: pricing.offerTotalMinor,
      providerCurrency: pricing.offerCurrency,
      fxRate: String(pricing.fxRate),
      fxMarginPercent: String(pricing.fxMarginPercent),
      airfareCopCents: pricing.airfareMinor,
      serviceFeeCopCents: pricing.serviceFeeMinor,
      totalCopCents: pricing.totalMinor,
      paymentProvider: this.gateway.id,
    });
    this.logger.log(`Orden ${order.reference} creada por ${pricing.totalMinor / 100} COP`);
    return this.toResponse(order);
  }

  /**
   * HU-305: estado de la orden. Al volver de Wompi llega el id de la transacción: se consulta con la llave
   * privada por si el evento aún no llegó, para no dejar al viajero esperando.
   */
  async get(reference: string, transactionId?: string): Promise<OrderResponse> {
    let order = await this.findOrThrow(reference);
    if (transactionId && (order.status === 'awaiting_payment' || order.status === 'expired')) {
      const transaction = await this.gateway.getTransaction(transactionId).catch((error: unknown) => {
        this.logger.warn(`No se pudo consultar la transacción ${transactionId}: ${String(error)}`);
        return null;
      });
      if (transaction?.reference === reference) await this.applyTransaction(transaction, 'redirect');
      order = await this.findOrThrow(reference);
    }
    if (order.status === 'awaiting_payment' && order.offerExpiresAt.getTime() <= Date.now()) {
      order = (await this.orders.transition(reference, 'expired', {}, { source: 'expiry' })) ?? order;
    }
    return this.toResponse(order);
  }

  /** Aplica una transacción verificada (evento de Wompi, consulta o pago de demostración). Es idempotente. */
  async applyTransaction(transaction: PaymentTransaction, source: 'event' | 'redirect' | 'demo') {
    const order = await this.orders.findByReference(transaction.reference);
    if (!order) {
      this.logger.warn(`Transacción ${transaction.id} con referencia desconocida ${transaction.reference}`);
      return;
    }
    const detail = { source, transactionId: transaction.id, paymentStatus: transaction.status };
    const patch = { paymentTransactionId: transaction.id, paymentMethod: transaction.paymentMethodType };

    if (FAILED_PAYMENT_STATUSES.has(transaction.status)) {
      await this.orders.transition(order.reference, 'payment_failed', patch, detail);
      return;
    }
    if (transaction.status !== 'APPROVED') return;

    if (transaction.amountInCents !== order.totalCopCents || transaction.currency !== 'COP') {
      // Nunca se emite si el monto aprobado no es el de la orden: alguien alteró el pago.
      this.logger.error(`Monto aprobado ${transaction.amountInCents} ${transaction.currency} no coincide con la orden ${order.reference}`);
      await this.orders.transition(order.reference, 'payment_failed', patch, { ...detail, reason: 'amount_mismatch', approvedAmount: transaction.amountInCents });
      return;
    }
    await this.orders.transition(order.reference, 'payment_approved', patch, detail);
    await this.issue(order.reference);
  }

  redirectUrlFor(reference: string) {
    return `${this.webBaseUrl}/pago/resultado?referencia=${encodeURIComponent(reference)}`;
  }

  async findOrThrow(reference: string) {
    const order = await this.orders.findByReference(reference);
    if (!order) throw new NotFoundException('No encontramos esa orden.');
    return order;
  }

  /**
   * TE-20: emite una sola vez. La transición payment_approved → issuing es atómica, así que si el evento
   * y la consulta del viajero llegan juntos, solo uno llama a la aerolínea.
   */
  private async issue(reference: string) {
    const claimed = await this.orders.transition(reference, 'issuing');
    if (!claimed) return;
    try {
      const result = await this.provider.createOrder({
        offerId: claimed.offerId,
        reference,
        amountMinor: claimed.providerTotalMinor,
        currency: claimed.providerCurrency,
        passengers: claimed.passengers,
        contact: claimed.contact,
      });
      await this.orders.transition(reference, 'issued', result, { providerOrderId: result.providerOrderId });
      this.logger.log(`Orden ${reference} emitida: ${result.bookingReference}`);
    } catch (error) {
      this.logger.error(`No se pudo emitir ${reference}; queda para reembolso`, error instanceof Error ? error.stack : String(error));
      await this.orders.transition(reference, 'issue_failed_refund_pending', {}, { error: error instanceof Error ? error.message : String(error) });
    }
  }

  private toResponse(order: OrderRow): OrderResponse {
    const canPay = order.status === 'awaiting_payment' && order.offerExpiresAt.getTime() > Date.now();
    const leadPassenger = order.passengers[0];
    return {
      reference: order.reference,
      status: order.status,
      offer: order.offerSnapshot as FlightOffer,
      pricing: { airfareMinor: order.airfareCopCents, serviceFeeMinor: order.serviceFeeCopCents, totalMinor: order.totalCopCents, currency: 'COP' },
      passengers: order.passengers.map((passenger) => ({ type: passenger.type, fullName: `${passenger.givenName} ${passenger.familyName}` })),
      contactEmail: maskEmail(order.contact.email),
      offerExpiresAt: order.offerExpiresAt.toISOString(),
      checkoutUrl: canPay
        ? this.gateway.checkoutUrl({
            reference: order.reference,
            amountInCents: order.totalCopCents,
            expiresAt: order.offerExpiresAt,
            redirectUrl: this.redirectUrlFor(order.reference),
            customer: {
              email: order.contact.email,
              phone: order.contact.phone,
              fullName: leadPassenger ? `${leadPassenger.givenName} ${leadPassenger.familyName}` : '',
            },
          })
        : null,
      paymentMethod: order.paymentMethod,
      bookingReference: order.bookingReference,
      isDemo: order.providerId === 'demo' || order.paymentProvider === 'demo',
    };
  }
}
