import { Body, Controller, Get, Headers, HttpCode, Inject, Logger, NotFoundException, Post, Query, UnauthorizedException } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { z } from 'zod';
import { DemoPaymentGateway } from '../payments/demo-payment.gateway.js';
import { InvalidEventSignatureError, PAYMENT_GATEWAY, type PaymentGateway } from '../payments/payment-gateway.js';
import { OrdersService } from './orders.service.js';

const referenceSchema = z.string().regex(/^HMS-[A-Z0-9]{8}$/);
const demoCompleteSchema = z.object({ reference: referenceSchema, approved: z.boolean() });

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const demoCheckoutPage = (reference: string, amountLabel: string) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pago de demostración</title>
<style>body{font-family:system-ui,sans-serif;background:#F4F6FA;color:#0B1220;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
main{background:#fff;border:1px solid #DDE3EE;border-radius:16px;padding:28px;max-width:380px;width:100%}
p.tag{background:#FFF4D6;color:#7A5200;border-radius:8px;padding:8px 12px;font-size:14px}
strong.amount{display:block;font-size:28px;margin:8px 0 20px}
button{width:100%;padding:14px;border-radius:10px;border:0;font-size:16px;font-weight:600;margin-top:10px;cursor:pointer}
.ok{background:#1E5BFF;color:#fff}.no{background:#fff;color:#B42318;border:1px solid #DDE3EE}</style></head>
<body><main><p class="tag">Demostración: no se cobra dinero. En producción aquí aparece el checkout de Wompi.</p>
<p>Orden ${escapeHtml(reference)}</p><strong class="amount">${escapeHtml(amountLabel)}</strong>
<button class="ok" data-approved="true">Aprobar pago</button><button class="no" data-approved="false">Rechazar pago</button></main>
<script>for(const b of document.querySelectorAll('button'))b.onclick=async()=>{document.querySelectorAll('button').forEach(x=>x.disabled=true);
const r=await fetch('complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({reference:${JSON.stringify(reference)},approved:b.dataset.approved==='true'})});
const {redirectUrl}=await r.json();location.assign(redirectUrl)}</script></body></html>`;

@ApiTags('pagos')
@Controller('v1/payments')
export class PaymentEventsController {
  private readonly logger = new Logger(PaymentEventsController.name);

  constructor(
    @Inject(OrdersService) private readonly orders: OrdersService,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
  ) {}

  /** Wompi reintenta hasta 3 veces si no recibe 200; procesar dos veces el mismo evento no tiene efecto. */
  @Post('wompi/events')
  @HttpCode(200)
  @ApiOperation({ summary: 'Recibe los eventos de Wompi y verifica su checksum.' })
  @ApiOkResponse({ description: 'Evento procesado o ignorado.' })
  @ApiUnauthorizedResponse({ description: 'Checksum inválido.' })
  async wompiEvent(@Body() body: unknown, @Headers('x-event-checksum') checksum?: string) {
    let transaction;
    try {
      transaction = this.gateway.parseEvent(body, checksum);
    } catch (error) {
      if (error instanceof InvalidEventSignatureError) {
        this.logger.warn('Evento de Wompi con firma inválida');
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
    if (transaction) await this.orders.applyTransaction(transaction, 'event');
    return { received: true };
  }

  @Get('demo/checkout')
  @ApiExcludeEndpoint()
  async demoCheckout(@Query('reference', { schema: referenceSchema }) reference: string) {
    this.requireDemo();
    const order = await this.orders.findOrThrow(reference);
    const amount = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(order.totalCopCents / 100);
    return new Response(demoCheckoutPage(reference, amount), { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }

  @Post('demo/complete')
  @HttpCode(200)
  @ApiExcludeEndpoint()
  async demoComplete(@Body({ schema: demoCompleteSchema }) body: z.infer<typeof demoCompleteSchema>) {
    const gateway = this.requireDemo();
    const order = await this.orders.findOrThrow(body.reference);
    const transaction = gateway.complete(order.reference, order.totalCopCents, body.approved);
    await this.orders.applyTransaction(transaction, 'demo');
    return { redirectUrl: `${this.orders.redirectUrlFor(order.reference)}&id=${transaction.id}` };
  }

  private requireDemo() {
    if (!(this.gateway instanceof DemoPaymentGateway)) throw new NotFoundException();
    return this.gateway;
  }
}
