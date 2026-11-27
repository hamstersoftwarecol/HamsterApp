# Sprint 3 · Resultados de vuelos

**Objetivo:** el viajero ve los vuelos de su búsqueda, los ordena y filtra, revisa el detalle de cada uno y entiende qué hacer cuando no hay resultados, algo falla o la oferta venció. En web y en móvil.

**Capacidad:** 36 SP efectivos.

| ID | Historia | SP |
|----|----------|----|
| HU-020 | Lista de resultados: precio total, aerolínea, horarios, duración y escalas | 8 |
| HU-021 | Carga con progreso y skeletons | 5 |
| HU-022 | Ordenar por Mejor, Más barato y Más rápido | 3 |
| HU-023 | Filtrar por escalas | 2 |
| HU-024 | Filtrar por aerolínea | 3 |
| HU-028 | Detalle del vuelo: tramos, escalas, aeronave, cambio de aeropuerto, llegada al día siguiente | 5 |
| HU-031 | Aviso de oferta vencida o resultados viejos, con "Actualizar" | 3 |
| HU-032 | Estados vacío y de error con sugerencias | 3 |
| **Total** | | **32** |

**Pasa al sprint 4:** HU-025 y HU-026 (filtros de horario, precio y duración), HU-029 (tarifas), HU-030 y HU-033, y el inicio del checkout (HU-300 a HU-305).

## Decisiones

- **Precio:** se muestra el total de la oferta en la moneda de Duffel, con impuestos, y la cantidad de pasajeros que cubre. La conversión a COP con tasa fija es TE-25 (sprint 5–6).
- **"Mejor":** combina precio (60 %), duración (30 %) y escalas (10 %), cada uno normalizado frente a los demás resultados. Se documenta en el código de `feature-flight-results`.
- **Datos de demostración:** mientras no exista el token de Duffel, el backend puede usar un proveedor de demostración (`FLIGHT_PROVIDER=demo`), que solo se activa fuera de producción. La web y el móvil muestran un aviso visible: "Datos de demostración, no son precios reales".

## Resultado (27 de noviembre de 2026)

Terminado. Lint, typecheck, tests (94 unitarias) y build pasan en todo el monorepo, y las 20 pruebas e2e pasan en local.

- **Backend:** las ofertas incluyen el nombre y el logo de la aerolínea, la aeronave, la aerolínea operadora, la duración por tramo y los pasajeros que cubre el total. Se agregó el proveedor de demostración (`FLIGHT_PROVIDER=demo`), que se ignora en producción.
- **`packages/feature-flight-results`:** orden "Mejor" (60 % precio, 30 % duración, 10 % escalas), filtros con precio mínimo, escalas con avisos (larga, nocturna, cambio de aeropuerto), formatos, y los hooks `useFlightSearch` y `useNow`, compartidos por web y móvil.
- **Web (`/vuelos`):** carga con progreso, pestañas de orden, filtros (panel lateral en escritorio y desplegable en celular), tarjetas con detalle, error con reintento, estado vacío, resultados viejos con "Actualizar" y ofertas vencidas marcadas.
- **Móvil:** la misma funcionalidad, con lista virtualizada (`FlatList`) y filtros en una hoja.
- **E2E:** 4 escenarios de resultados con la API simulada en Playwright (lista y orden, filtros, detalle, error con reintento, vacío y aviso de demostración).

**Verificado en vivo:** web en escritorio y celular, y app en el simulador de iOS, con el proveedor de demostración.

**Pendiente o sin verificar**
- Resultados reales de Duffel: falta el token.
- Los precios se muestran en la moneda del proveedor (USD). La conversión a COP es TE-25.
- Android sigue sin probarse en emulador.
