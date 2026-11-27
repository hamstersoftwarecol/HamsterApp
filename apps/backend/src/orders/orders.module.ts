import { Module } from '@nestjs/common';
import { FlightsModule } from '../flights/flights.module.js';
import { PaymentsModule } from '../payments/payments.module.js';
import { OrdersController } from './orders.controller.js';
import { OrdersRepository } from './orders.repository.js';
import { OrdersService } from './orders.service.js';
import { PaymentEventsController } from './payment-events.controller.js';

@Module({
  imports: [FlightsModule, PaymentsModule],
  controllers: [OrdersController, PaymentEventsController],
  providers: [OrdersRepository, OrdersService],
})
export class OrdersModule {}
