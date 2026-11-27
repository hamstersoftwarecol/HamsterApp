import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Documento OpenAPI de la API (TE-08). Fuente de los tipos de packages/core-api-client. */
export const createOpenApiDocument = (app: INestApplication) =>
  SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('HamsterApp API')
      .setDescription('API de búsqueda y compra de vuelos de HamsterApp.')
      .setVersion('1.0')
      .build(),
  );
