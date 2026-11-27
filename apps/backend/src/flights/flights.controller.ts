import { Body, Controller, Get, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { ApiGoneResponse, ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import type { SchemaObject } from '@nestjs/swagger';
import { z } from 'zod';
import {
  flightSearchRequestSchema,
  flightSearchResponseSchema,
  offerDetailResponseSchema,
  type FlightSearchRequest,
} from './flight-search.schema.js';
import { FlightsService } from './flights.service.js';

const responseJsonSchema = z.toJSONSchema(flightSearchResponseSchema, { target: 'openapi-3.0' }) as SchemaObject;
const offerDetailJsonSchema = z.toJSONSchema(offerDetailResponseSchema, { target: 'openapi-3.0' }) as SchemaObject;
const offerIdSchema = z.string().regex(/^[A-Za-z0-9_]{3,80}$/, 'Identificador de oferta inválido.');

@ApiTags('vuelos')
@Controller('v1')
export class FlightsController {
  constructor(@Inject(FlightsService) private readonly flights: FlightsService) {}

  @Post('flights/search')
  @HttpCode(200)
  @ApiOperation({ summary: 'Busca vuelos en vivo (TE-05) con caché de 10 minutos (TE-06).' })
  @ApiOkResponse({ description: 'Ofertas ordenadas de la más barata a la más cara.', schema: responseJsonSchema })
  @ApiServiceUnavailableResponse({ description: 'Proveedor no configurado, con fallas o circuito abierto.' })
  search(@Body({ schema: flightSearchRequestSchema }) query: FlightSearchRequest) {
    return this.flights.search(query);
  }

  @Get('offers/:offerId')
  @ApiOperation({ summary: 'Confirma precio y disponibilidad de una oferta antes de pagar (HU-300).' })
  @ApiOkResponse({ description: 'Oferta con su precio actual y el desglose.', schema: offerDetailJsonSchema })
  @ApiGoneResponse({ description: 'La oferta venció o ya no existe.' })
  @ApiServiceUnavailableResponse({ description: 'Proveedor no configurado, con fallas o circuito abierto.' })
  getOffer(@Param('offerId', { schema: offerIdSchema }) offerId: string) {
    return this.flights.getOffer(offerId);
  }
}
