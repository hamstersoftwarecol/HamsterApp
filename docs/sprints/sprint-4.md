# Sprint 4 · Tarifas e inicio del checkout

**Objetivo:** el viajero refina los resultados por horario, precio y duración, compara las tarifas de un mismo vuelo y entra al checkout: el precio se confirma con la aerolínea, ve cuánto tiempo le queda, ingresa los datos de los pasajeros y revisa el desglose antes de pagar. En web y en móvil.

**Capacidad:** 36 SP efectivos.

| ID | Historia | SP |
|----|----------|----|
| HU-025 | Filtrar por hora de salida y de llegada | 3 |
| HU-026 | Filtrar por precio y duración | 3 |
| HU-029 | Comparar tarifas del mismo vuelo (equipaje, cambios, reembolso) | 5 |
| HU-030 | Pasar de la tarifa elegida al checkout en un paso | 3 |
| HU-300 | Confirmar precio y disponibilidad antes de pagar | 5 |
| HU-301 | Datos de los pasajeros con validación | 8 |
| HU-302 | Comprar sin crear cuenta (correo de contacto) | 3 |
| HU-303 | Resumen con desglose y aceptación de condiciones | 3 |
| HU-304 | Tiempo restante de la oferta | 3 |
| **Total** | | **36** |

**Pasa al sprint 5:** HU-305 (confirmación con localizador), porque depende de crear la orden (TE-20) y del pago (E18); y HU-033 (compartir).

## Decisiones

- **Tarifas:** Duffel devuelve una oferta por cada tarifa (por ejemplo Basic, Classic y Flex) del mismo vuelo. Se agrupan las ofertas con los mismos vuelos y se muestran como opciones de una sola tarjeta.
- **Revalidación:** `GET /v1/offers/:id` consulta la oferta en el proveedor al entrar al checkout. Si el precio cambió, se muestra la diferencia y se pide confirmar. Si ya no existe, responde 410 y se ofrece volver a los resultados.
- **Cargo de servicio:** configurable con `SERVICE_FEE_MINOR` (por defecto 0) mientras se define HU-220. Aparece como una línea separada en el desglose.
- **Datos personales:** los datos de los pasajeros viven solo en la memoria del navegador o la app durante el checkout. Se envían al backend recién al crear la orden (sprint 5).
- **Pago:** el checkout termina en "Continuar al pago", desactivado hasta el sprint 5.

## Resultado (27 de noviembre de 2026)

Terminado. Lint, typecheck, tests (120 unitarias) y build pasan en todo el monorepo, y las 28 pruebas e2e pasan tanto con el servidor de desarrollo como con el build de producción (igual que en la CI).

- **Backend:** las ofertas traen el nombre de la tarifa, el equipaje incluido y las condiciones de cambio y reembolso. Nuevo `GET /v1/offers/:id`, con un desglose que incluye el cargo de servicio y responde 410 si la oferta venció. El modo demostración genera las familias Basic, Classic y Flex, y recuerda las ofertas que entregó para poder revalidarlas.
- **`feature-flight-results`:** filtros por franja horaria (salida y llegada de la ida, salida de la vuelta), precio máximo y duración máxima; agrupación de tarifas por vuelo, y descripción de cada tarifa en palabras de viajero, sin inventar condiciones que la aerolínea no informe.
- **`feature-checkout` (nuevo):** validación de pasajeros (nombre, edad según el tipo medida el último día de viaje, pasaporte en viajes internacionales) y de contacto (correo y celular colombiano o internacional); contador de la oferta con aviso en los últimos 5 minutos; detección de cambios de precio, y hooks compartidos.
- **Web:** filtros nuevos (rangos y franjas), tarifas en cada vuelo con "Elegir", y la página `/checkout` con contador, aviso de cambio de precio, formulario de pasajeros y contacto, desglose y aceptación de condiciones.
- **Móvil:** lo mismo, con selector de fecha de nacimiento en rueda y filtros como opciones (precio y duración por cortes).

**Verificado en vivo:** web (resultados, tarifas, checkout y validación) y simulador de iOS (tarifas, checkout, pasaporte en un vuelo internacional, validación y fecha de nacimiento).

**Pendiente o sin verificar**
- El pago y la confirmación (HU-305, E18 y TE-20) son del sprint 5. "Continuar al pago" valida los datos, pero todavía no cobra ni reserva.
- Precios reales de Duffel: falta el token.
- Android sigue sin probarse en emulador.
