# HamsterApp

Comparador de vuelos, alojamientos y carros para Colombia, con web, iOS y Android.

- Backlog: [docs/product-backlog.md](docs/product-backlog.md)
- Investigación de proveedores (SP-01, SP-02): [docs/spikes/SP-01-SP-02-proveedores.md](docs/spikes/SP-01-SP-02-proveedores.md)
- Guía de investigación con usuarios (SP-05): [docs/research/SP-05-guia-investigacion-usuarios.md](docs/research/SP-05-guia-investigacion-usuarios.md)

## Estructura

Monorepo con Turborepo y pnpm. Las dependencias solo apuntan hacia abajo: `apps/* → feature-* → platform-* → core-*`.

```
apps/
  web/        Next.js (App Router, Tailwind)
  mobile/     Expo / React Native (Expo Router)
  backend/    NestJS (API de vuelos, Duffel, caché, OpenAPI)
  e2e/        Pruebas e2e con Playwright
packages/
  core-types/ Contratos de dominio: búsqueda, oferta, precio por proveedor
  core-utils/ Funciones puras: formato de moneda, validación de búsqueda
  core-places/ Catálogo de aeropuertos, búsqueda y aeropuerto más cercano
  core-theme/ Tokens del sistema de diseño Hamster Software
  core-api-client/ Cliente tipado generado desde OpenAPI
  feature-flight-search/ Lógica compartida del buscador
  feature-flight-results/ Lógica compartida de resultados: orden, filtros, tarifas, formatos y carga
  feature-checkout/ Lógica compartida del checkout: pasajeros, contacto, contador y cambios de precio
  platform-ui/ Componentes de React Native
```

Cada paquete expone su API solo desde `index.ts` (sin imports profundos) y usa exports con nombre. Las únicas excepciones son las rutas de Next.js y Expo Router, que el framework exige con `export default`.

## Requisitos

- Node 22 o superior (ver `.nvmrc`)
- pnpm 9

## Comandos

```bash
pnpm install
```

```bash
pnpm dev
```

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Por app:

```bash
pnpm --filter @hamsterapp/web dev
```

```bash
pnpm --filter @hamsterapp/mobile start
```

```bash
pnpm --filter @hamsterapp/backend dev
```

## Prueba de concepto con Duffel (SP-01)

Crea un token de prueba en el panel de Duffel (modo test) y ejecuta:

```bash
DUFFEL_ACCESS_TOKEN=duffel_test_xxx pnpm --filter @hamsterapp/backend poc:duffel
```

Busca BOG–MDE, BOG–CTG, CLO–BOG y BOG–MIA para dentro de 3 semanas, y reporta las ofertas, la latencia, las aerolíneas y la oferta más barata. El adaptador está en `apps/backend/src/providers/duffel/`.

## API de vuelos (sprint 2)

Copia `apps/backend/.env.example` a `apps/backend/.env` y pon tu token de prueba de Duffel. Sin token, la búsqueda responde 503 y no inventa precios.

Para desarrollar la interfaz sin token, usa `FLIGHT_PROVIDER=demo`: genera vuelos de demostración (solo fuera de producción) y la web y el móvil muestran el aviso "Modo demostración". `.claude/launch.json` ya levanta el backend así.

La web y el móvil leen la URL de la API de `NEXT_PUBLIC_API_URL` y `EXPO_PUBLIC_API_URL` (ver los `.env.example`). En un emulador de Android usa `http://10.0.2.2:4000`.

- Búsqueda: `POST /v1/flights/search` (validación con Zod, caché de 10 minutos, tiempo límite y circuit breaker).
- Revalidar una oferta antes de pagar: `GET /v1/offers/:id` (responde 410 si venció). Devuelve el total en pesos: tasa `FX_RATES_TO_COP`, margen `FX_MARGIN_PERCENT` y cargo `SERVICE_FEE_COP`.
- Documentación interactiva: `http://localhost:4000/docs` (solo fuera de producción).
- Cliente tipado para web y móvil: `packages/core-api-client`. Si cambias la API, regenéralo y commitea el resultado (la CI lo exige):

```bash
pnpm --filter @hamsterapp/backend openapi:export && pnpm --filter @hamsterapp/core-api-client generate
```

## Órdenes y pagos con Wompi (sprint 5)

- `POST /v1/orders` revalida la oferta, congela el total en pesos y devuelve la referencia (`HMS-XXXXXXXX`) y la URL del checkout de Wompi.
- `GET /v1/orders/:reference?transactionId=` muestra el estado; con el id que Wompi agrega al volver, concilia el pago con la API de Wompi.
- `POST /v1/payments/wompi/events` recibe los eventos de Wompi y verifica su checksum. Regístrala en el panel de Wompi como URL de eventos.
- La emisión en Duffel ocurre una sola vez por orden: el paso a `issuing` es un UPDATE atómico.
- Base de datos: Postgres con `DATABASE_URL`; sin ella, PGlite en `apps/backend/.data/pglite` (no requiere Docker). Las migraciones se aplican al arrancar. Si cambias `src/database/schema.ts`: `pnpm --filter @hamsterapp/backend db:generate`.
- Sin llaves de Wompi, `PAYMENT_PROVIDER=demo` muestra una página de pago con botones Aprobar y Rechazar (solo fuera de producción). `.claude/launch.json` ya levanta el backend así.
- Para probar con el sandbox de Wompi, pon las llaves de prueba en `apps/backend/.env` (ver `.env.example`) y usa la tarjeta 4242 4242 4242 4242 (aprobada) o 4111 1111 1111 1111 (rechazada). Para recibir eventos en local necesitas un túnel público hacia el puerto 4000.

## Pruebas e2e

Playwright prueba el buscador web en escritorio y celular. Levanta su propio servidor en el puerto 3100; con la web ya corriendo en el 3000, puedes reutilizarla:

```bash
E2E_WEB_PORT=3000 pnpm --filter @hamsterapp/e2e test:e2e
```

## Notas

- `.npmrc` usa `node-linker=hoisted`, que Expo necesita en monorepos con pnpm.
- El backend no importa los paquetes `core-*`: su contrato se publica como OpenAPI y la web y el móvil lo consumen con `core-api-client`.
- CI: `.github/workflows/ci.yml` corre lint, typecheck, test y build en cada PR. Los despliegues (Vercel, EAS y la nube del backend) se agregan cuando existan las cuentas.
