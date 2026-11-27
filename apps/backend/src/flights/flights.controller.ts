import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import type { SchemaObject } from '@nestjs/swagger';
import { z } from 'zod';
import { flightSearchRequestSchema, flightSearchResponseSchema, type FlightSearchRequest } from './flight-search.schema.js';
import { FlightsService } from './flights.service.js';

const responseJsonSchema = z.toJSONSchema(flightSearchResponseSchema, { target: 'openapi-3.0' }) as SchemaObject;

@ApiTags('vuelos')
@Controller('v1/flights')
export class FlightsController {
  constructor(@Inject(FlightsService) private readonly flights: FlightsService) {}

  @Post('search')
  @HttpCode(200)
  @ApiOperation({ summary: 'Busca vuelos en vivo (TE-05) con caché de 10 minutos (TE-06).' })
  @ApiOkResponse({ description: 'Ofertas ordenadas de la más barata a la más cara.', schema: responseJsonSchema })
  @ApiServiceUnavailableResponse({ description: 'Proveedor no configurado, con fallas o circuito abierto.' })
  search(@Body({ schema: flightSearchRequestSchema }) query: FlightSearchRequest) {
    return this.flights.search(query);
  }
}
