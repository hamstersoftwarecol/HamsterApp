import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';
import { createOpenApiDocument } from './openapi/openapi.js';

const DEFAULT_CORS_ORIGINS = 'http://localhost:3000,http://localhost:8081';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors({ origin: (process.env.CORS_ORIGINS ?? DEFAULT_CORS_ORIGINS).split(',') });

  // La documentación es pública por diseño de Swagger: solo fuera de producción.
  if (process.env.NODE_ENV !== 'production') {
    SwaggerModule.setup('docs', app, () => createOpenApiDocument(app), { jsonDocumentUrl: 'docs/json' });
  }

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
