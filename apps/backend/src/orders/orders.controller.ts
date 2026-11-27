import { Body, Controller, Get, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiGoneResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiTags, ApiUnprocessableEntityResponse } from '@nestjs/swagger';
import type { SchemaObject } from '@nestjs/swagger';
import { z } from 'zod';
import { createOrderRequestSchema, orderResponseSchema, type CreateOrderRequest } from './orders.schema.js';
import { OrdersService } from './orders.service.js';

const orderJsonSchema = z.toJSONSchema(orderResponseSchema, { target: 'openapi-3.0' }) as SchemaObject;
const referenceSchema = z.string().regex(/^HMS-[A-Z0-9]{8}$/, 'Referencia inválida.');
const transactionIdSchema = z.string().regex(/^[A-Za-z0-9_-]{3,80}$/).optional();

@ApiTags('órdenes')
@Controller('v1/orders')
export class OrdersController {
  constructor(@Inject(OrdersService) private readonly orders: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Crea la orden con el precio en pesos y devuelve la URL de pago (TE-22).' })
  @ApiCreatedResponse({ description: 'Orden esperando pago.', schema: orderJsonSchema })
  @ApiGoneResponse({ description: 'La oferta venció.' })
  @ApiUnprocessableEntityResponse({ description: 'Los pasajeros no coinciden con la oferta.' })
  create(@Body({ schema: createOrderRequestSchema }) body: CreateOrderRequest) {
    return this.orders.create(body);
  }

  @Get(':reference')
  @ApiOperation({ summary: 'Estado de la orden; con transactionId concilia el pago con Wompi (HU-305).' })
  @ApiOkResponse({ description: 'Orden.', schema: orderJsonSchema })
  @ApiNotFoundResponse({ description: 'No existe.' })
  @ApiQuery({ name: 'transactionId', required: false, description: 'Id que Wompi agrega a la URL de regreso.' })
  get(
    @Param('reference', { schema: referenceSchema }) reference: string,
    @Query('transactionId', { schema: transactionIdSchema }) transactionId?: string,
  ) {
    return this.orders.get(reference, transactionId);
  }
}
