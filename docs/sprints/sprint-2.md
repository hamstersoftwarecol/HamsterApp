# Sprint 2 · Conexión con proveedores

**Objetivo:** el backend busca vuelos reales en Duffel de forma confiable (tiempo límite, circuit breaker y caché) y los expone con una API documentada, con un cliente tipado para la web y el móvil. Además, el origen se puede precargar con el aeropuerto más cercano y el buscador web queda cubierto por pruebas e2e en CI.

**Capacidad:** 36 SP efectivos.

| ID | Historia / tarea | SP |
|----|------------------|----|
| TE-05 | Capa de proveedores: módulo de vuelos en NestJS, adaptador de Duffel, tiempo límite y circuit breaker | 13 |
| TE-06 | Caché de búsquedas (10 minutos, configurable) | 5 |
| TE-08 | OpenAPI y cliente tipado generado (`packages/core-api-client`) | 3 |
| HU-003 | Origen con el aeropuerto más cercano (ubicación del dispositivo, con permiso) | 3 |
| TE-09 | Pruebas e2e del buscador web con Playwright, en CI | 8 |
| **Total** | | **32** |

**Fuera de este sprint:** TE-04 (observabilidad: necesita la cuenta de Sentry o de NestJS Observe) y las pruebas e2e en móvil (se evalúan Maestro o Detox en el sprint 3).

## Decisiones técnicas

- **Contrato de la API:** el backend define la entrada con esquemas Zod y publica OpenAPI. La web y el móvil consumen tipos generados desde ese documento, de modo que el backend no depende del código TypeScript de los paquetes compartidos.
- **Resiliencia:** `@nestjs/resilience` con un preset `duffel`: tiempo límite por intento y circuit breaker (50 % de fallos en 10 llamadas abre el circuito por 30 s). Sin reintentos, porque la búsqueda es un POST.
- **Caché:** `@nestjs/cache-manager` en memoria, con la búsqueda normalizada como clave. En producción se cambia a Redis.
- **Sin token de Duffel,** la API responde 503 "Proveedor no configurado". Nunca inventa precios.

## Resultado (27 de noviembre de 2026)

Terminado. Lint, typecheck, tests (77 unitarias) y build pasan en todo el monorepo, y las 12 pruebas e2e pasan en local.

- **TE-05:** `POST /v1/flights/search` en `apps/backend/src/flights/`. El contrato `FlightProvider` aísla a Duffel. Se probó en vivo: la entrada inválida responde 400 con mensajes en español, y sin token responde 503.
- **TE-06:** caché en memoria por búsqueda normalizada. Las búsquedas fallidas no se guardan.
- **TE-08:** OpenAPI en `/docs` y `/docs/json`, y `packages/core-api-client` (tipos generados y cliente con `openapi-fetch`). La CI falla si el cliente queda desactualizado.
- **HU-003:** botón "Usar mi ubicación" en la web y en el móvil. Si el permiso ya estaba concedido, el origen se precarga al abrir. Se probó en el navegador (ubicación simulada) y en el simulador de iOS.
- **TE-09:** Playwright con 6 escenarios en escritorio y en celular. Nuevo job `e2e` en la CI.

**Pendiente o sin verificar**
- Búsqueda real contra Duffel: falta el token de prueba.
- El job `e2e` y el chequeo de OpenAPI no han corrido en GitHub, porque no hay repositorio remoto.
- La geolocalización por IP (alternativa cuando no hay permiso) no se implementó: necesita un servicio externo.
- La caché es en memoria: con varias instancias del backend hay que pasar a Redis.
