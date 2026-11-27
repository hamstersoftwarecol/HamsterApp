import { Module } from '@nestjs/common';
import { DuffelFlightProvider } from './duffel-flight.provider.js';
import { FLIGHT_PROVIDER } from './flight-provider.js';
import { FlightsController } from './flights.controller.js';
import { FlightsService } from './flights.service.js';

@Module({
  controllers: [FlightsController],
  providers: [FlightsService, { provide: FLIGHT_PROVIDER, useClass: DuffelFlightProvider }],
})
export class FlightsModule {}
