# Sprint 1 · Búsqueda de vuelos

**Objetivo:** el viajero arma una búsqueda de vuelos válida en web y en móvil, con el sistema de diseño de Hamster Software. Los resultados reales llegan en el sprint 3; en este sprint la búsqueda lleva a una pantalla de resultados provisional.

**Capacidad:** 36 SP efectivos (45 SP con un 20 % de reserva).

| ID | Historia / tarea | SP |
|----|------------------|----|
| TE-03 | Design system: tokens compartidos (`core-theme`), componentes web y móvil, modo oscuro | 13 |
| TE-07 | Textos externalizados y formato de moneda (base del sprint 0) | 3 |
| HU-001 | Buscar ida y vuelta con validación | 8 |
| HU-002 | Autocompletar ciudades y aeropuertos | 5 |
| HU-004 | Solo ida | 2 |
| HU-006 | Pasajeros y cabina | 3 |
| HU-009 | Búsquedas recientes | 2 |
| HU-011 | Intercambiar origen y destino | 1 |
| **Total** | | **37** |

**Pasa al sprint 2:** TE-05 (capa de proveedores con Duffel), TE-06 (caché) y HU-003 (aeropuerto más cercano).

## Decisiones técnicas

- **Aeropuertos (HU-002):** catálogo local en `packages/core-places`, con los aeropuertos de Colombia y los destinos internacionales más buscados desde Colombia. La búsqueda ignora tildes, tolera un error de tipeo y agrupa las ciudades con código IATA propio (Nueva York, Buenos Aires). En TE-05 se completa con la API de lugares de Duffel desde el backend.
- **Lógica compartida:** `packages/feature-flight-search` contiene el estado del formulario, la validación con mensajes en español, las búsquedas recientes y la conversión a URL. No depende de la plataforma; web y móvil solo dibujan la interfaz.
- **Tokens:** `packages/core-theme` replica el sistema de diseño Hamster Software (colores en modo claro y oscuro, espaciado, radios y tipografía Montserrat).

## Criterio de terminado del sprint

Formulario funcionando en web (escritorio y celular) y en el simulador de iOS, en modo claro y oscuro. Lint, typecheck y tests en verde.

## Resultado (26 de noviembre de 2026)

Terminado. Las historias del sprint funcionan en la web (escritorio y celular, modo claro y oscuro) y en el simulador de iOS con Expo Go (modo claro y oscuro). Lint, typecheck, tests y build pasan en todo el monorepo.

- Paquetes nuevos: `core-theme`, `core-places`, `feature-flight-search` (lógica compartida con tests) y `platform-ui` (componentes de React Native).
- Web: buscador en `/` y resultados provisionales en `/vuelos?desde=…`.
- Móvil: buscador en la pestaña Buscar. Los resultados se apilan encima de las pestañas: `app/(tabs)` dentro de un Stack raíz.

**Pendiente o sin verificar**
- Android: no se probó en un emulador.
- El catálogo de aeropuertos es local, con 55 aeropuertos. Se reemplaza por la API de Duffel en TE-05.
- La búsqueda tolera errores de tipeo, pero puede sugerir ciudades parecidas (p. ej. "nueva" también muestra Neiva, al final de la lista).
