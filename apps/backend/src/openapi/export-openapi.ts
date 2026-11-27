import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { createOpenApiDocument } from './openapi.js';

// Escribe el OpenAPI en packages/core-api-client para regenerar el cliente tipado sin levantar el servidor.
const OUTPUT = resolve(import.meta.dirname, '../../../../packages/core-api-client/openapi.json');

const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
const document = createOpenApiDocument(app);
writeFileSync(OUTPUT, `${JSON.stringify(document, null, 2)}\n`);
await app.close();
console.log(`OpenAPI escrito en ${OUTPUT}`);
