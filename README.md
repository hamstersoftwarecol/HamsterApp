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
  backend/    NestJS (API, adaptadores de proveedores)
packages/
  core-types/ Contratos de dominio: búsqueda, oferta, precio por proveedor
  core-utils/ Funciones puras: formato de moneda, validación de búsqueda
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

## Notas

- `.npmrc` usa `node-linker=hoisted`, que Expo necesita en monorepos con pnpm.
- El backend todavía no consume `packages/core-*`. Compila con `nodenext`, y se conectará al definir TE-05, la capa de proveedores.
- CI: `.github/workflows/ci.yml` corre lint, typecheck, test y build en cada PR. Los despliegues (Vercel, EAS y la nube del backend) se agregan cuando existan las cuentas.
