import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DemoFlightProvider } from './demo-flight.provider.js';
import { DuffelFlightProvider } from './duffel-flight.provider.js';
import { FLIGHT_PROVIDER, type FlightProvider } from './flight-provider.js';
import { FlightsController } from './flights.controller.js';
import { FlightsService } from './flights.service.js';

/** FLIGHT_PROVIDER=demo usa datos de demostración, solo fuera de producción. Por defecto, Duffel. */
export const selectFlightProvider = (config: ConfigService): FlightProvider => {
  const wantsDemo = config.get<string>('FLIGHT_PROVIDER') === 'demo';
  const isProduction = config.get<string>('NODE_ENV') === 'production';
  return wantsDemo && !isProduction ? new DemoFlightProvider() : new DuffelFlightProvider(config);
};

@Module({
  controllers: [FlightsController],
  providers: [FlightsService, { provide: FLIGHT_PROVIDER, useFactory: selectFlightProvider, inject: [ConfigService] }],
  exports: [FlightsService, FLIGHT_PROVIDER],
})
export class FlightsModule {}
