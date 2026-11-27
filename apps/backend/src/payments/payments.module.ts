import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DemoPaymentGateway } from './demo-payment.gateway.js';
import { PAYMENT_GATEWAY, type PaymentGateway } from './payment-gateway.js';
import { WompiGateway } from './wompi/wompi.gateway.js';

/** PAYMENT_PROVIDER=demo usa la página de pago de demostración, solo fuera de producción. Por defecto, Wompi. */
export const selectPaymentGateway = (config: ConfigService): PaymentGateway => {
  const wantsDemo = config.get<string>('PAYMENT_PROVIDER') === 'demo';
  const isProduction = config.get<string>('NODE_ENV') === 'production';
  if (!wantsDemo || isProduction) return new WompiGateway(config);
  const apiBaseUrl = config.get<string>('API_BASE_URL') ?? `http://localhost:${config.get<string>('PORT') ?? 3000}`;
  return new DemoPaymentGateway(apiBaseUrl);
};

@Module({
  providers: [{ provide: PAYMENT_GATEWAY, useFactory: selectPaymentGateway, inject: [ConfigService] }],
  exports: [PAYMENT_GATEWAY],
})
export class PaymentsModule {}
