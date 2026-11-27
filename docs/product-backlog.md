# HamsterApp — Product Backlog

**Versión:** 2.0 · 26 de noviembre de 2026. Cambio de modelo: de metabuscador a **agencia de viajes online (OTA) con Duffel** (decisión en `docs/spikes/SP-01-SP-02-proveedores.md`).
**Referencia analizada:** kayak.com.co (buscador de vuelos, alojamientos y carros; Explore; IA; Wishlist; Trips; alertas de precio; páginas SEO por destino)
**Nombre de trabajo:** HamsterApp (provisional)

---

## 1. Visión del producto

> Para **viajeros en Colombia y Latinoamérica** que quieren **pagar menos y comprar sin complicaciones**, **HamsterApp** es una **agencia de viajes online** donde buscan, comparan y **compran** vuelos con precios en vivo de las aerolíneas, en español, en pesos colombianos y con medios de pago locales. A diferencia de los metabuscadores, el usuario no sale de la app para comprar y tiene un solo lugar para su reserva, sus cambios y su soporte.

**Objetivos del MVP (R1)**
1. Buscar, comparar y **comprar** vuelos en web, iOS y Android, con precios en vivo vía Duffel.
2. Cobrar en pesos con tarjeta, PSE y Nequi, y emitir el tiquete de forma confiable.
3. Gestionar la reserva después de la compra: verla, cancelarla, pedir reembolso y recibir soporte.
4. Retener con alertas de precio y cuenta; atraer tráfico orgánico con SEO.
5. Operar como agencia legalmente constituida (RNT, facturación electrónica y derechos del pasajero).

**Fuera de alcance del MVP (no-objetivos)**
- Venta de alojamientos y carros (R2: Duffel Stays y Duffel Cars, o afiliados).
- Paquetes vuelo + hotel, actividades, cruceros y programa de lealtad.
- Canal B2B / agencias corporativas.
- Selección de asientos y equipaje adicional (R2).

---

## 2. Supuestos (validar con el negocio)

| # | Supuesto | Qué cambia si es falso |
|---|----------|------------------------|
| S1 | Modelo **agencia de viajes online (OTA)**: HamsterApp vende vuelos. Ingresos por cargo de servicio o *markup* por reserva y por servicios adicionales. *(Decidido el 26 de noviembre de 2026.)* | Si se vuelve al metabuscador, salen E17–E21 y el R1 se reduce a la mitad. |
| S1a | **Duffel** es el proveedor de vuelos. Se usa su acreditación (*Managed Content*), así que HamsterApp no necesita IATA propia. Costo: US$3 por orden + 1 % del valor en contenido gestionado + US$2 por servicio adicional pagado. Las búsquedas son gratis hasta 1.500 por reserva. | Si Duffel no cubre bien Colombia (Wingo, Clic) o su acreditación no aplica al mercado colombiano, se suma un consolidador local o un GDS. |
| S1b | Duffel cobra en **USD** y HamsterApp cobra en **COP**. Se prepaga saldo en Duffel y la diferencia cambiaria es un riesgo de HamsterApp. | Si Duffel ofrece liquidación en COP, desaparece el riesgo cambiario. |
| S1c | Pasarela de pagos local (se elige en SP-06): tarjeta con 3DS, PSE y Nequi, con campos alojados, de modo que HamsterApp no toca datos de tarjeta (PCI DSS SAQ A). | Si se usa Duffel Payments, el alcance de pagos baja, pero se pierden PSE y Nequi. |
| S1d | HamsterApp se registra como **agencia de viajes** en el Registro Nacional de Turismo y factura electrónicamente ante la DIAN el cargo de servicio. | Sin RNT no se puede operar legalmente como agencia en Colombia. |
| S2 | Mercado inicial **Colombia**, idioma español y moneda **COP**; la arquitectura queda lista para más países y monedas. | Se adelanta la épica de multi-país (dominios, monedas, impuestos locales). |
| S3 | Los datos vienen de **APIs de proveedores (Duffel) y, en alojamientos y carros, posiblemente de afiliados**, nunca de *scraping* (Kayak y similares lo bloquean). | — |
| S4 | **Stack propuesto:** monorepo Turborepo en TypeScript; web en **Next.js** (SSR para SEO); móvil en **Expo / React Native**; API en **NestJS**; **PostgreSQL**; **Redis** para caché de precios; colas **BullMQ** para alertas; infraestructura en la nube con CDN. | Las historias son agnósticas al stack; solo cambian las tareas técnicas (TE-xx). |
| S5 | Equipo de referencia de 7 personas: 2 web, 2 móvil, 2 backend (uno dedicado a reservas y pagos) y 1 QA, más PO, diseñador UX/UI y apoyo legal y contable externo. Velocidad estimada de **45 SP por sprint de 2 semanas**. | Se recalcula la duración de los releases. |

---

## 3. Personas

| Persona | Contexto | Lo que más le importa |
|---------|----------|-----------------------|
| **Laura, 27 — viajera de ocio** | Viaja de Cali a Cartagena o San Andrés en puentes festivos. Planea desde el celular. | Precio más bajo, alertas, fechas flexibles, compartir por WhatsApp. |
| **Andrés, 41 — viajero de negocios** | Vuela BOG–MDE dos veces al mes. | Rapidez, vuelos directos, horarios, itinerario en un solo lugar. |
| **Familia Gómez** | Vacaciones internacionales una vez al año (Miami, Punta Cana). | Comparar hoteles, equipaje incluido, precio total sin sorpresas. |

---

## 4. Convenciones

- **ID:** `HU-xxx` historia de usuario · `TE-xx` habilitador técnico · `SP-xx` *spike* (investigación con tiempo limitado).
- **Prioridad (MoSCoW):** Must · Should · Could · Won't (por ahora).
- **Estimación:** Story Points en escala Fibonacci (1, 2, 3, 5, 8, 13). Una historia de 13 se debe dividir antes de entrar a un sprint.
- **Release:** **R1** = MVP · **R2** = crecimiento · **R3** = diferenciación.
- **Plataforma:** W = web · M = móvil (iOS + Android) · B = backend · A = backoffice.

---

## 5. Mapa de épicas

| Épica | Nombre | Objetivo | Release principal |
|-------|--------|----------|-------------------|
| E00 | Descubrimiento | Elegir proveedores y validar el modelo de datos antes de construir | R1 |
| E01 | Fundaciones técnicas | Monorepo, CI/CD, design system, integraciones y observabilidad | R1 |
| E02 | Búsqueda de vuelos | Formulario de búsqueda rápido y sin errores | R1 |
| E03 | Resultados y comparación de vuelos | Encontrar la mejor opción y la tarifa adecuada | R1 |
| E04 | Alojamientos | Buscar, comparar y reservar hoteles (Duffel Stays o afiliados) | R2 |
| E05 | Carros de alquiler | Buscar, comparar y reservar carros (Duffel Cars o afiliados) | R2 |
| E06 | Cuenta y perfil | Identidad, preferencias y derechos sobre los datos | R1 |
| E07 | Alertas de precio y notificaciones | Retención: avisar cuando baja un precio | R1 |
| E08 | Favoritos (Wishlist) | Guardar y seguir opciones | R2 |
| E09 | Trips / Itinerarios | Organizar el viaje en un solo lugar | R2 |
| E10 | Explorar e inteligencia de precios | Inspirar y aconsejar cuándo comprar | R2–R3 |
| E11 | Planificador con IA | Buscar y planear en lenguaje natural | R2–R3 |
| E12 | Contenido y SEO | Adquisición orgánica | R1 |
| E13 | Monetización y analítica | Medir el embudo y los ingresos | R1 |
| E14 | Backoffice | Operar proveedores, contenido y soporte | R1–R2 |
| E15 | Legal, confianza y accesibilidad | Cumplimiento en Colombia y confianza del usuario | R1 |
| E16 | Experiencia móvil nativa | Calidad de app de tienda | R1 |
| E17 | Reserva de vuelos (checkout) | Pasar del resultado al tiquete emitido sin errores | R1 |
| E18 | Pagos | Cobrar en COP con medios locales, de forma segura y conciliada | R1 |
| E19 | Postventa | Cancelaciones, reembolsos, cambios y avisos de la aerolínea | R1–R2 |
| E20 | Atención al cliente | Resolver problemas de reservas con rapidez | R1 |
| E21 | Cumplimiento como agencia | Operar legalmente: RNT, DIAN, derechos del pasajero, PCI y fraude | R1 |

---

## 6. Backlog detallado

### E00 · Descubrimiento

| ID | Historia / tarea | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|------------------|-------------------------------|------|----|-----|------|
| SP-01 | Prueba de concepto con Duffel: búsqueda en modo test y luego en vivo para BOG–MDE, BOG–CTG, CLO–BOG y BOG–MIA. Medir cobertura (Avianca, LATAM, Wingo, Clic, Satena), latencia y condiciones de *Managed Content* para Colombia. | Script `pnpm --filter @hamsterapp/backend poc:duffel` ejecutado. Informe de cobertura y latencia. Confirmación escrita de Duffel sobre la venta a clientes en Colombia. | Must | 5 | R1 | B |
| SP-02 | Evaluar alojamientos para el R2: Duffel Stays (acceso y cobertura en Cartagena, Medellín, San Andrés y Santa Marta) frente a afiliados (Booking.com, Expedia). | Recomendación con costos y modelo (venta o redirección). | Should | 3 | R2 | B |
| SP-06 | Elegir la pasarela de pagos (p. ej. Wompi, Mercado Pago, PayU, ePayco): tarjeta con 3DS, PSE, Nequi, cuotas, tokenización, comisiones, tiempos de liquidación, reembolsos y API de conciliación. | Matriz comparativa, recomendación y cuenta *sandbox* funcionando. | Must | 5 | R1 | B |
| SP-07 | Asesoría legal y contable: RNT, obligaciones de agencia, retracto y desistimiento (RAC 3 y Ley 1480, incluida la suspensión provisional del retracto aéreo por el Consejo de Estado), facturación electrónica, tratamiento tributario del cargo de servicio y SARLAFT si aplica. | Concepto escrito que alimenta E21 y los términos y condiciones. | Must | 3 | R1 | — |
| SP-03 | Evaluar proveedores de carros (p. ej. Rentalcars, DiscoverCars). | Documento con recomendación. | Should | 3 | R2 | B |
| SP-04 | Evaluar la viabilidad de la predicción de precios: datos históricos necesarios y modelo base. | Precisión medida sobre 3 meses de histórico propio. Decisión de avanzar o no. | Could | 5 | R2 | B |
| SP-05 | Investigación con usuarios: 8 entrevistas y pruebas de usabilidad del prototipo en Figma. | Hallazgos priorizados que ajustan el backlog. | Must | 5 | R1 | — |

### E01 · Fundaciones técnicas

| ID | Historia / tarea | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|------------------|-------------------------------|------|----|-----|------|
| TE-01 | Configurar el monorepo (apps `web`, `mobile`, `api`; paquetes `core-ui`, `core-utils`, `api-client`). | Build, lint y typecheck pasan en CI. Un solo comando levanta todo en local. | Must | 5 | R1 | W M B |
| TE-02 | Pipeline de CI/CD con entornos dev, staging y prod. | Despliegue automático a staging al hacer merge en `main`. Prod con aprobación. *Preview* por cada PR (web) y builds internos (móvil). | Must | 8 | R1 | W M B |
| TE-03 | Design system compartido: tokens, tipografía, color y componentes base. | Tokens compartidos entre web y móvil. Componentes Button, Input, DatePicker, Card, Chip, Modal/BottomSheet, Skeleton y Toast. Modo oscuro. Contraste AA. | Must | 13 | R1 | W M |
| TE-04 | Observabilidad: logs, métricas, trazas y alertas de errores. | Sentry (o similar) en web, móvil y API. Dashboard de latencia p95 de búsqueda por proveedor. | Must | 5 | R1 | B |
| TE-05 | Capa de integración de proveedores (adaptadores + normalización de ofertas). | Contrato común de oferta. Agregar un proveedor no requiere cambios en el front. Timeout y *circuit breaker* por proveedor. | Must | 13 | R1 | B |
| TE-06 | Caché de búsquedas y precios. | Una búsqueda idéntica en menos de 15 min sale de caché. TTL configurable por proveedor. Tasa de acierto visible en el dashboard. | Must | 5 | R1 | B |
| TE-07 | Internacionalización y formato de moneda. | Textos externalizados. COP sin decimales y con separador de miles. Fechas en formato es-CO. Listo para USD y MXN. | Must | 3 | R1 | W M |
| TE-08 | API documentada (OpenAPI) y cliente tipado generado. | El cliente se regenera en CI. Web y móvil lo consumen sin tipos manuales. | Should | 3 | R1 | B |
| TE-09 | Pruebas e2e de los flujos críticos (búsqueda → resultados → checkout → pago en sandbox → emisión en modo test) en web y móvil. | Se ejecutan en cada PR. Bloquean el merge si fallan. | Must | 8 | R1 | W M |
| TE-10 | *Rate limiting* y protección anti-bots propia. | Límites por IP y usuario. Los bots no consumen cuota de los proveedores. | Should | 5 | R2 | B |

### E02 · Búsqueda de vuelos

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-001 | Como viajero, quiero buscar vuelos de ida y vuelta indicando origen, destino y fechas, para ver las opciones disponibles. | Origen ≠ destino. Vuelta ≥ ida. No permite fechas pasadas. Mensajes de validación claros. | Must | 8 | R1 | W M |
| HU-002 | Como viajero, quiero autocompletar ciudades y aeropuertos, para no tener que saber los códigos. | Busca por ciudad, código IATA o nombre del aeropuerto. Tolera tildes y errores ("Bogota", "medelin"). Ofrece "Todos los aeropuertos" para ciudades con varios. Responde en menos de 150 ms. | Must | 5 | R1 | W M B |
| HU-003 | Como viajero, quiero que el origen se precargue con mi aeropuerto más cercano, para buscar más rápido. | Usa la geolocalización con permiso, o la IP si no hay permiso. Siempre se puede editar. | Should | 3 | R1 | W M |
| HU-004 | Como viajero, quiero buscar vuelos solo de ida. | Selector Ida y vuelta / Solo ida. | Must | 2 | R1 | W M |
| HU-005 | Como viajero, quiero buscar un viaje multidestino (hasta 6 tramos). | Agregar y quitar tramos. Valida que las fechas vayan en orden. | Should | 5 | R2 | W M |
| HU-006 | Como viajero, quiero elegir pasajeros (adultos, niños, bebés) y cabina. | Máximo 9 pasajeros. Bebés ≤ adultos. Cabinas: Económica, Premium, Ejecutiva y Primera. | Must | 3 | R1 | W M |
| HU-007 | Como viajero, quiero buscar con fechas flexibles (±3 días), para encontrar el día más barato. | Matriz de precios 7×7 con el más barato resaltado. | Should | 8 | R2 | W M B |
| HU-008 | Como viajero, quiero incluir aeropuertos cercanos (p. ej. Rionegro y Olaya Herrera). | Casilla por cada campo. Los resultados indican qué aeropuerto usa cada vuelo. | Could | 3 | R2 | W M |
| HU-009 | Como viajero, quiero ver mis búsquedas recientes, para repetirlas en un toque. | Se guardan localmente sin necesidad de cuenta. Muestra las últimas 5. Se pueden borrar. | Must | 2 | R1 | W M |
| HU-010 | Como viajero, quiero ver precios indicativos en el calendario, para elegir fechas baratas. | Colores por rango de precio. Leyenda "precio aproximado". | Should | 8 | R2 | W M B |
| HU-011 | Como viajero, quiero intercambiar origen y destino con un botón. | Un toque intercambia ambos campos. | Must | 1 | R1 | W M |

### E03 · Resultados y comparación de vuelos

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-020 | Como viajero, quiero ver una lista de vuelos con precio, aerolínea, horarios, duración y escalas, para comparar de un vistazo. | **Precio total por persona con impuestos y tasas incluidos.** Logo de la aerolínea. Indica "+1 día" cuando llega al día siguiente. | Must | 8 | R1 | W M B |
| HU-021 | Como viajero, quiero ver resultados mientras siguen llegando, para no esperar a todos los proveedores. | Primeros resultados en menos de 3 s (p95). Barra de progreso. *Skeletons*. El orden no "salta" mientras el usuario hace scroll. | Must | 5 | R1 | W M B |
| HU-022 | Como viajero, quiero ordenar por Mejor, Más barato o Más rápido. | Pestañas con el precio y la duración de cada criterio. La fórmula de "Mejor" (precio, duración y escalas) está documentada. | Must | 3 | R1 | W M |
| HU-023 | Como viajero, quiero filtrar por número de escalas. | Opciones: directo, 1 escala y 2+ escalas, cada una con su precio mínimo. | Must | 2 | R1 | W M |
| HU-024 | Como viajero, quiero filtrar por aerolínea. | Lista de aerolíneas con su precio mínimo. Opción "Solo esta". | Must | 3 | R1 | W M |
| HU-025 | Como viajero, quiero filtrar por hora de salida y de llegada. | Sliders por tramo. Franjas de mañana, tarde y noche. | Should | 3 | R1 | W M |
| HU-026 | Como viajero, quiero filtrar por precio y por duración total. | Sliders con el número de resultados en vivo. | Should | 3 | R1 | W M |
| HU-027 | Como viajero, quiero filtrar por equipaje incluido (de mano y de bodega), para comparar el precio real. | Iconos de equipaje en cada resultado. Advertencia cuando el proveedor no informa el equipaje. | Should | 5 | R2 | W M B |
| HU-028 | Como viajero, quiero ver el detalle del vuelo (tramos, escalas, aeronave). | Resalta las escalas largas (más de 4 h), los cambios de aeropuerto y las conexiones nocturnas. | Must | 5 | R1 | W M |
| HU-029 | Como viajero, quiero comparar las tarifas del mismo vuelo (p. ej. Basic, Classic, Flex) con lo que incluye cada una, para elegir la que me conviene. | Equipaje, cambios, reembolso y selección de asiento por tarifa, tomados de las condiciones de Duffel. Diferencia de precio frente a la más barata. | Must | 5 | R1 | W M B |
| HU-030 | Como viajero, quiero pasar de la tarifa elegida a la compra en un solo paso. | Botón "Continuar" que abre el checkout (E17). Registra el evento con el ID de la búsqueda. | Must | 3 | R1 | W M B |
| HU-031 | Como viajero, quiero saber cuándo una oferta está por vencer. | Las ofertas de Duffel expiran (`expires_at`). Si la oferta venció, se avisa y se busca de nuevo con un toque. Si los resultados tienen más de 15 minutos, aparece "Actualizar". | Must | 3 | R1 | W M |
| HU-032 | Como viajero, quiero ver sugerencias útiles cuando no hay resultados o algo falla. | Propone fechas cercanas o quitar filtros. Si un proveedor falla, la búsqueda no se rompe. | Must | 3 | R1 | W M |
| HU-033 | Como viajero, quiero compartir un vuelo por WhatsApp o con un enlace. | El enlace reabre la búsqueda con ese vuelo destacado, en la web o en la app. | Should | 3 | R1 | W M |
| HU-034 | Como viajero, quiero etiquetas como "Más barato", "Directo más barato" y "Más rápido". | Máximo una etiqueta por resultado. | Could | 2 | R2 | W M |
| HU-035 | Como viajero, quiero una matriz resumen de aerolínea × escalas con el precio mínimo. | Al hacer clic en una celda se aplica el filtro. | Could | 5 | R3 | W |

### E04 · Alojamientos

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-040 | Como viajero, quiero buscar alojamientos por ciudad, zona u hotel, con fechas, huéspedes y habitaciones. | Autocompletado de ciudades, barrios y hoteles. Edades de los niños obligatorias. | Should | 5 | R2 | W M B |
| HU-041 | Como viajero, quiero una lista de alojamientos con foto, precio por noche y total, puntuación y ubicación. | El precio total de la estancia incluye impuestos. Distancia al centro. Carga progresiva. | Should | 8 | R2 | W M B |
| HU-042 | Como viajero, quiero ver los alojamientos en un mapa con precios. | Pines con el precio. Lista y mapa sincronizados. Botón "Buscar en esta zona". | Should | 8 | R2 | W M |
| HU-043 | Como viajero, quiero filtrar por precio, estrellas, puntuación, tipo, servicios (wifi, piscina, desayuno) y cancelación gratuita. | Conteo de resultados en vivo. Los filtros se mantienen al volver atrás. | Should | 5 | R2 | W M |
| HU-044 | Como viajero, quiero ordenar por recomendados, precio, puntuación o distancia. | El orden "Recomendados" está documentado. | Should | 2 | R2 | W M |
| HU-045 | Como viajero, quiero ver el detalle del alojamiento. | Galería, servicios, políticas (check-in, cancelación, mascotas), mapa y resumen de reseñas. | Should | 8 | R2 | W M |
| HU-046 | Como viajero, quiero comparar el precio de un alojamiento entre proveedores. | Lista ordenada por precio, con el tipo de habitación y las condiciones de cada uno. | Should | 5 | R2 | W M B |
| HU-047 | Como viajero, quiero reservar el alojamiento. | Con Duffel Stays: reutiliza el checkout y los pagos (E17, E18). Con afiliado: redirección con atribución. Depende de SP-02. | Should | 2 | R2 | W M B |
| HU-048 | Como viajero, quiero un resumen de las reseñas hecho con IA (lo bueno y lo malo). | Basado solo en reseñas reales. Marcado como "Generado con IA". | Could | 5 | R3 | W M B |

### E05 · Carros de alquiler

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-060 | Como viajero, quiero buscar carros por lugar de recogida (aeropuerto o ciudad), con devolución en otro lugar, fechas, horas y edad del conductor. | Valida que la devolución sea posterior a la recogida. Avisa de recargos por edad. | Should | 5 | R2 | W M B |
| HU-061 | Como viajero, quiero ver carros con tipo, capacidad, transmisión, kilometraje, política de combustible y precio total. | El precio total incluye los seguros obligatorios que informe el proveedor. | Should | 5 | R2 | W M |
| HU-062 | Como viajero, quiero filtrar por tipo de carro, transmisión, empresa y ubicación de recogida. | Conteo de resultados en vivo. | Should | 3 | R2 | W M |
| HU-063 | Como viajero, quiero reservar el carro. | Con Duffel Cars: reutiliza el checkout (E17). Con afiliado: redirección con atribución. | Should | 3 | R2 | W M B |

### E06 · Cuenta y perfil

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-080 | Como usuario, quiero registrarme e iniciar sesión con mi correo usando un código, sin contraseña. | Código de 6 dígitos que expira en 10 min. Límite de intentos. | Must | 5 | R1 | W M B |
| HU-081 | Como usuario, quiero iniciar sesión con Google y con Apple. | Sign in with Apple disponible en iOS (Apple lo exige si hay login social). Las cuentas con el mismo correo se vinculan. | Must | 5 | R1 | W M B |
| HU-082 | Como visitante, quiero buscar y comparar sin crear cuenta. | Solo se pide iniciar sesión para crear alertas, favoritos o trips, y después se retoma la acción que se estaba haciendo. | Must | 2 | R1 | W M |
| HU-083 | Como usuario, quiero configurar mi aeropuerto de origen, moneda, idioma y notificaciones. | Las preferencias se aplican en todas las plataformas. | Should | 3 | R1 | W M B |
| HU-084 | Como usuario, quiero que mis búsquedas recientes y favoritos se sincronicen entre la web y el móvil. | Lo guardado sin sesión se fusiona al iniciar sesión. | Should | 3 | R2 | W M B |
| HU-085 | Como usuario, quiero eliminar mi cuenta y descargar mis datos. | Eliminación desde la app (Apple y Google lo exigen). Exportación en JSON. Cumple la Ley 1581 de 2012. | Must | 3 | R1 | W M B |
| HU-086 | Como usuario, quiero desbloquear la app con biometría. | Face ID, Touch ID y huella en Android. | Could | 2 | R3 | M |

### E07 · Alertas de precio y notificaciones

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-100 | Como viajero, quiero crear una alerta de precio para una ruta y fechas desde los resultados. | Se crea con un toque (interruptor en los resultados). Pide sesión si no la hay. | Must | 5 | R1 | W M B |
| HU-101 | Como viajero, quiero una alerta con fechas flexibles ("cualquier fin de semana de marzo"). | Rango de fechas y duración del viaje configurables. | Should | 5 | R2 | W M B |
| HU-102 | Como viajero, quiero recibir un push y un correo cuando baje el precio. | Umbral configurable (por defecto, 5 % o más). Máximo 1 aviso al día por alerta. El enlace abre los resultados actualizados. | Must | 8 | R1 | M B |
| HU-103 | Como viajero, quiero gestionar mis alertas (pausar, editar y eliminar). | Lista con el precio actual, el precio inicial y la tendencia. | Must | 3 | R1 | W M |
| TE-11 | Job periódico de revisión de precios de las alertas. | Escala a 100.000 alertas. Respeta los límites de cada proveedor. Agrupa alertas de la misma ruta. | Must | 8 | R1 | B |
| HU-105 | Como usuario, quiero elegir qué notificaciones recibo y darme de baja con un clic. | Enlace de baja en cada correo. Ajustes por tipo de notificación. | Must | 2 | R1 | W M B |

### E08 · Favoritos (Wishlist)

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-120 | Como viajero, quiero guardar vuelos, alojamientos y destinos en favoritos. | Icono de corazón en los resultados y en el detalle. | Should | 3 | R2 | W M B |
| HU-121 | Como viajero, quiero ver mis favoritos con el precio actualizado. | Indica si el precio subió o bajó desde que se guardó. | Should | 5 | R2 | W M B |
| HU-122 | Como viajero, quiero compartir una lista de favoritos para planear en grupo. | Enlace de solo lectura. Votación opcional en R3+. | Could | 5 | R3 | W M B |

### E09 · Trips / Itinerarios

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-140 | Como viajero, quiero crear un viaje y agregar reservas a mano (vuelo, hotel, carro, actividad). | Formularios por tipo de reserva. Autocompleta el vuelo a partir del número de vuelo. | Should | 5 | R2 | W M B |
| HU-141 | Como viajero, quiero ver mi viaje como una línea de tiempo con horarios locales. | Zonas horarias correctas. Agrupado por día. | Should | 5 | R2 | W M |
| HU-142 | Como viajero, quiero importar reservas reenviando el correo de confirmación. | Reconoce los formatos de los principales proveedores (Avianca, LATAM, Booking…). Si no reconoce el correo, avisa. | Could | 13 | R3 | B |
| HU-143 | Como viajero, quiero el estado de mi vuelo en tiempo real y avisos de retraso o cambio de puerta. | Push en tiempo real. Requiere un proveedor de estado de vuelos. | Could | 8 | R3 | M B |
| HU-144 | Como viajero, quiero compartir mi itinerario con mis acompañantes. | Enlace o invitación con permiso de solo lectura o de edición. | Could | 3 | R3 | W M B |
| HU-145 | Como viajero, quiero ver mi itinerario sin conexión. | Disponible offline en el móvil. Sincroniza al recuperar la conexión. | Should | 3 | R2 | M |

### E10 · Explorar e inteligencia de precios

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-160 | Como viajero sin destino fijo, quiero un mapa con destinos y precios desde mi ciudad, para inspirarme. | Filtros por presupuesto, mes, duración y solo directos. Precios indicativos con la fecha de actualización. | Should | 13 | R2 | W M B |
| HU-161 | Como viajero, quiero saber cuál es el mejor mes para viajar a un destino. | Gráfico de precio promedio por mes y clima básico. | Should | 5 | R2 | W M B |
| HU-162 | Como viajero, quiero una recomendación de "Compra ya" o "Espera", con su nivel de confianza. | Solo se muestra si la confianza supera el umbral validado en SP-04. Explica el porqué. | Could | 13 | R3 | W M B |
| HU-163 | Como viajero, quiero ver el histórico de precios de la ruta en los resultados. | Gráfico de los últimos 60 días. | Could | 5 | R3 | W M B |
| HU-164 | Como viajero, quiero ver todos los vuelos directos desde mi ciudad. | Lista y mapa de rutas directas con aerolíneas y frecuencia. | Could | 5 | R2 | W M B |

### E11 · Planificador con IA

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-180 | Como viajero, quiero buscar en lenguaje natural ("playa en enero por menos de un millón desde Cali"). | Convierte la frase en filtros visibles y editables. **Nunca inventa precios:** todos los precios vienen de los proveedores. | Should | 8 | R2 | W M B |
| HU-181 | Como viajero, quiero un asistente conversacional que me ayude a planear un viaje (destino, itinerario, presupuesto). | Cada sugerencia enlaza a una búsqueda real. Conserva el contexto de la conversación. | Could | 13 | R3 | W M B |
| HU-182 | Como negocio, quiero límites y salvaguardas para la IA. | Solo responde temas de viaje. Aviso visible de IA. Límite de uso por usuario. Registro de conversaciones para mejorar la calidad, con consentimiento. | Must* | 5 | R2 | B |

\* Obligatoria en cuanto se lance cualquier funcionalidad de IA.

### E12 · Contenido y SEO

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-200 | Como visitante, quiero una página de inicio con el buscador, destinos populares y la propuesta de valor. | El buscador es visible sin hacer scroll en el móvil. LCP menor a 2,5 s en 4G. | Must | 5 | R1 | W |
| HU-201 | Como visitante que llega desde Google, quiero páginas de destino ("Vuelos a Cartagena", "Hoteles en Medellín") con información útil. | Renderizado en el servidor (SSR). Metadatos y datos estructurados (schema.org). Precios indicativos actualizados a diario. 30 destinos al lanzar. | Should | 8 | R1 | W B |
| HU-202 | Como visitante, quiero páginas de ruta ("Vuelos Bogotá–Medellín") con aerolíneas, frecuencia y precios. | Generadas a partir de datos para el top 200 de rutas. | Should | 8 | R2 | W B |
| HU-203 | Como usuario, quiero un centro de ayuda y preguntas frecuentes. | Buscable. Incluye "¿Cómo gana dinero HamsterApp?". | Must | 2 | R1 | W M |
| TE-12 | SEO técnico: sitemap, robots, canonical, hreflang y Core Web Vitals en verde. | Las páginas clave son indexables. CWV en verde en el informe de campo. | Must | 3 | R1 | W |
| HU-205 | Como visitante, quiero guías y artículos de viaje. | Gestionados desde un CMS. Enlazados a las búsquedas. | Could | 5 | R3 | W A |

### E13 · Monetización y analítica

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-220 | Como negocio, quiero configurar el cargo de servicio y el *markup* por ruta, aerolínea y canal. | Cambios sin desplegar y con auditoría. El precio mostrado siempre incluye el cargo (precio total). | Must | 5 | R1 | A B |
| HU-221 | Como negocio, quiero un reporte de margen por reserva: ingreso (cargo, *markup*, servicios adicionales) menos costos (Duffel, pasarela, diferencia cambiaria). | Actualización diaria por ruta, aerolínea y canal. Exportable. | Must | 5 | R1 | A B |
| HU-222 | Como producto, quiero medir el embudo búsqueda → resultados → tarifa → checkout → pago → emisión. | Eventos estandarizados en web y móvil. Se activa solo con consentimiento. | Must | 5 | R1 | W M B |
| HU-223 | Como producto, quiero hacer experimentos A/B con *feature flags*. | Asignación estable por usuario. Lectura de resultados en el dashboard. | Should | 5 | R2 | W M B |
| HU-224 | Como negocio, quiero espacios patrocinados claramente marcados. | Etiqueta "Patrocinado". **El orden "Más barato" nunca se altera por publicidad.** | Could | 5 | R3 | W M B |

### E14 · Backoffice

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-240 | Como operador, quiero activar o desactivar proveedores y ver su salud (latencia, errores, tasa de respuesta). | Los cambios aplican sin desplegar. Alerta automática si un proveedor supera el 10 % de errores. | Must | 8 | R1 | A B |
| HU-241 | Como editor, quiero gestionar destinos populares, banners y preguntas frecuentes. | Vista previa antes de publicar. | Should | 5 | R2 | A |
| HU-242 | Como administrador, quiero roles y permisos con registro de auditoría. | Roles: admin, operador, editor y soporte. Cada acción queda registrada. | Should | 5 | R2 | A B |
| HU-243 | Como agente de soporte, quiero buscar un usuario, ver sus alertas y atender sus solicitudes de datos. | Acceso con permiso de soporte. Los datos sensibles se muestran enmascarados. | Should | 3 | R2 | A |

### E15 · Legal, confianza y accesibilidad

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-260 | Como usuario, quiero conocer los términos y la política de tratamiento de datos. | Cumple la Ley 1581 de 2012 (Habeas Data). Consentimiento explícito en el registro. Revisado por un abogado. | Must | 3 | R1 | W M |
| HU-261 | Como visitante, quiero decidir qué cookies acepto. | Rechazar lo no esencial es tan fácil como aceptar. La decisión se recuerda. | Must | 2 | R1 | W |
| HU-262 | Como usuario, quiero saber quién me vende (HamsterApp, agencia con RNT) y quién me transporta (la aerolínea), y cuánto cobra HamsterApp por su servicio. | Visible en el checkout, la confirmación y la ayuda. El cargo de servicio aparece separado en el desglose. | Must | 2 | R1 | W M |
| HU-263 | Como usuario con discapacidad, quiero usar los flujos principales con lector de pantalla y teclado. | WCAG 2.2 AA en búsqueda, resultados, checkout y pago. Probado con VoiceOver y TalkBack. | Must | 5 | R1 | W M |
| HU-264 | Como usuario, quiero un canal de peticiones, quejas y reclamos (PQR). | Formulario con número de radicado y respuesta dentro del plazo legal. | Should | 3 | R1 | W M B |

### E16 · Experiencia móvil nativa

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-280 | Como usuario de la app, quiero una navegación por pestañas (Buscar, Explorar, Trips, Alertas, Perfil). | Conserva el estado al cambiar de pestaña. Gestos nativos. | Must | 3 | R1 | M |
| HU-281 | Como usuario, quiero que los enlaces compartidos abran directamente en la app. | Universal Links (iOS) y App Links (Android). Si la app no está instalada, abre la web. | Must | 5 | R1 | M W |
| HU-282 | Como usuario, quiero entender para qué sirven las notificaciones antes de que la app pida permiso. | Pantalla previa al permiso. Se pide en el momento de valor (al crear la primera alerta). | Must | 2 | R1 | M |
| HU-283 | Como negocio, quiero publicar la app en App Store y Google Play. | Fichas, capturas, política de privacidad y etiquetas de privacidad completas. Aprobada en ambas tiendas. | Must | 5 | R1 | M |
| HU-284 | Como negocio, quiero actualizaciones OTA y poder forzar una versión mínima. | Las correcciones de JS se publican sin pasar por la tienda. Pantalla de "Actualiza la app". | Should | 3 | R1 | M |
| HU-285 | Como viajero, quiero un widget con mis alertas o mi próximo viaje. | Widgets para iOS y Android. | Could | 5 | R3 | M |
| HU-286 | Como viajero, quiero ver mis últimas búsquedas sin conexión. | Muestra los resultados guardados con la marca "Sin conexión". | Could | 3 | R2 | M |

### E17 · Reserva de vuelos (checkout)

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-300 | Como viajero, quiero que se confirme el precio y la disponibilidad antes de pagar. | Se consulta de nuevo la oferta en Duffel al entrar al checkout. Si el precio cambió, se muestra la diferencia y se pide confirmar. Si ya no existe, se ofrecen alternativas. | Must | 5 | R1 | W M B |
| HU-301 | Como viajero, quiero ingresar los datos de los pasajeros sin errores. | Nombre y apellidos tal como en el documento, fecha de nacimiento, género, documento (obligatorio en internacionales), correo y celular de contacto. Validación en línea y aviso de que el nombre no se puede cambiar después. | Must | 8 | R1 | W M |
| HU-302 | Como viajero, quiero comprar sin crear cuenta. | Compra como invitado con el correo. Al final se ofrece crear la cuenta, y la reserva se vincula si se usa el mismo correo. | Must | 3 | R1 | W M B |
| HU-303 | Como viajero, quiero ver un resumen final con el desglose antes de pagar. | Tarifa, impuestos y tasas, cargo de servicio de HamsterApp y total en COP. Condiciones de la tarifa (cambios, reembolso, equipaje). Aceptación explícita de términos y política de datos. | Must | 3 | R1 | W M |
| HU-304 | Como viajero, quiero ver cuánto tiempo me queda para completar la compra. | Contador basado en `expires_at` de la oferta. Al vencer, se recupera la búsqueda sin perder los datos de los pasajeros. | Must | 3 | R1 | W M |
| HU-305 | Como viajero, quiero recibir la confirmación con mi código de reserva. | Pantalla de éxito con el localizador de la aerolínea, correo con el itinerario y la factura, y la reserva visible en Trips. | Must | 5 | R1 | W M B |
| TE-20 | Crear la orden en Duffel de forma idempotente. | Clave de idempotencia por intento de compra. Nunca se emiten dos órdenes por un mismo pago. Reintentos seguros ante *timeouts*. | Must | 8 | R1 | B |
| TE-21 | Recibir webhooks de Duffel (orden creada, cambios iniciados por la aerolínea, cancelaciones). | Verificación de firma. Procesamiento idempotente. Cola con reintentos y alerta si fallan. | Must | 5 | R1 | B |
| HU-306 | Como viajero frecuente, quiero guardar a mis acompañantes habituales. | Viajeros guardados en el perfil, con autocompletado en el checkout. Datos de documento cifrados. | Should | 3 | R2 | W M B |
| HU-307 | Como viajero, quiero agregar equipaje antes de pagar. | Servicios disponibles de la oferta, con su precio. Se suman al total. | Should | 8 | R2 | W M B |
| HU-308 | Como viajero, quiero elegir mi asiento en un mapa. | Mapa de asientos de Duffel con precios. Accesible con lector de pantalla. | Could | 8 | R2 | W M B |

### E18 · Pagos

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-320 | Como viajero, quiero pagar con tarjeta de crédito o débito. | Campos alojados por la pasarela (HamsterApp no ve el número). 3DS cuando aplique. Mensajes de rechazo claros y en español. | Must | 8 | R1 | W M B |
| HU-321 | Como viajero, quiero pagar con PSE. | Selección de banco, redirección y regreso al estado correcto. Maneja los estados pendiente, aprobado y rechazado. | Must | 5 | R1 | W M B |
| HU-322 | Como viajero, quiero pagar con Nequi. | Notificación push en Nequi o QR, con tiempo de espera y estado visible. | Should | 5 | R1 | W M B |
| HU-323 | Como viajero, quiero diferir el pago con tarjeta de crédito a cuotas. | Selector de cuotas según lo que permita la pasarela. | Should | 2 | R1 | W M |
| TE-22 | Orquestar el pago y la emisión como una máquina de estados. | Flujo: autorizar → crear orden en Duffel → capturar. Si la emisión falla, se anula o reembolsa automáticamente. Cada transición queda registrada y es recuperable tras una caída. | Must | 13 | R1 | B |
| TE-23 | Conciliar a diario pasarela, Duffel y banco. | Reporte de descuadres con alerta. Cada orden cruza con su pago y su factura. | Must | 5 | R1 | B A |
| TE-24 | Gestionar el saldo prepagado en Duffel. | Alerta de saldo bajo según la venta proyectada. Las órdenes no fallan por falta de saldo. | Must | 3 | R1 | B A |
| TE-25 | Definir la política de tipo de cambio USD→COP. | Tasa fija durante la vida de la oferta, con margen configurable para cubrir la variación. La tasa usada queda registrada en cada orden. | Must | 5 | R1 | B |
| HU-324 | Como negocio, quiero prevenir el fraude con tarjeta. | Reglas de riesgo (velocidad, país, nombre distinto al del pagador, compras de última hora). Revisión manual de las órdenes riesgosas antes de emitir. Tasa de contracargos medida. | Must | 5 | R1 | B A |

### E19 · Postventa

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-340 | Como viajero, quiero ver mis reservas y su estado. | Lista de próximas y pasadas, con el estado (confirmada, cambiada, cancelada) y el localizador. Visible sin cuenta mediante correo + código de reserva. | Must | 3 | R1 | W M B |
| HU-341 | Como viajero, quiero cancelar mi reserva y saber cuánto me devuelven. | Cotización de cancelación de Duffel antes de confirmar. Monto, medio y plazo del reembolso. | Must | 8 | R1 | W M B |
| HU-342 | Como viajero, quiero ejercer el retracto o el desistimiento cuando aplique. | Reglas según el concepto legal (SP-07): plazos, retención máxima y tarifas excluidas. Reembolso dentro del plazo legal. | Must | 5 | R1 | W M B |
| HU-343 | Como viajero, quiero enterarme si la aerolínea cambia o cancela mi vuelo y saber qué opciones tengo. | Push y correo a partir de los cambios iniciados por la aerolínea (TE-21). Aceptar el cambio o pedir alternativas o reembolso. | Must | 5 | R1 | W M B |
| HU-344 | Como viajero, quiero seguir el estado de mi reembolso. | Estados: solicitado, aprobado por la aerolínea, enviado y recibido. Aviso en cada cambio. | Must | 3 | R1 | W M B |
| HU-345 | Como viajero, quiero hacer el check-in fácilmente. | Enlace al check-in de la aerolínea con el localizador, y recordatorio 24 o 48 horas antes. | Should | 2 | R1 | W M |
| HU-346 | Como viajero, quiero cambiar la fecha de mi vuelo. | Solicitud de cambio en Duffel, con las alternativas y la diferencia a pagar, que se cobra con la pasarela. | Should | 8 | R2 | W M B |

### E20 · Atención al cliente

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-360 | Como viajero, quiero hablar con una persona sobre mi reserva. | Chat o WhatsApp con el contexto de la reserva ya cargado. Horario visible y respuesta automática fuera de horario. | Must | 8 | R1 | W M B |
| HU-361 | Como agente, quiero ver todo sobre una reserva en un solo lugar. | Orden de Duffel, pagos, facturas, mensajes y notas internas. Acciones: reenviar confirmación, cancelar o reembolsar con doble aprobación sobre un monto definido. | Must | 8 | R1 | A B |
| HU-362 | Como negocio, quiero priorizar las emergencias. | Vuelo en menos de 24 horas o cancelado por la aerolínea: prioridad alta, alerta al turno y meta de respuesta en 15 minutos. | Should | 3 | R1 | A B |

### E21 · Cumplimiento como agencia

| ID | Historia | Criterios de aceptación clave | Prio | SP | Rel | Plat |
|----|----------|-------------------------------|------|----|-----|------|
| HU-380 | Como negocio, quiero operar con el Registro Nacional de Turismo vigente. | Número de RNT visible en el sitio, la app y las facturas. Recordatorio de renovación. | Must | 1 | R1 | W M |
| HU-381 | Como negocio, quiero facturar electrónicamente el cargo de servicio. | Factura electrónica validada por la DIAN, mediante un proveedor tecnológico autorizado, enviada al comprador con su confirmación. Notas crédito por reembolsos. | Must | 8 | R1 | B |
| HU-382 | Como viajero, quiero conocer mis derechos como pasajero antes de comprar. | Resumen de deberes y derechos (RAC 3) y condiciones de la tarifa, enlazados en el checkout y en la confirmación. | Must | 2 | R1 | W M |
| HU-383 | Como negocio, quiero términos de intermediación claros entre la agencia y la aerolínea. | Términos revisados por un abogado (SP-07). Versionados, con la aceptación registrada en cada orden. | Must | 3 | R1 | W M B |
| TE-26 | Mantener el alcance PCI DSS en SAQ A. | Ningún dato de tarjeta pasa por los servidores de HamsterApp. Cuestionario de autoevaluación completado. | Must | 3 | R1 | B |
| HU-384 | Como negocio, quiero cumplir las obligaciones de prevención de lavado de activos que apliquen. | Según SP-07: debida diligencia en compras de alto valor y reportes si aplican. | Should | 3 | R1 | B A |

---

## 7. Requisitos no funcionales

| Área | Requisito |
|------|-----------|
| Rendimiento | Primeros resultados de búsqueda en menos de 3 s (p95). LCP web menor a 2,5 s en móvil 4G. Arranque en frío de la app en menos de 2 s en un Android de gama media. |
| Disponibilidad | 99,9 % mensual para la búsqueda, el checkout y el pago. La caída de un proveedor no tumba la búsqueda. |
| Escalabilidad | 50 búsquedas/s sostenidas y 200 búsquedas/s en picos (festivos, temporada alta) sin degradarse. |
| Seguridad | OWASP ASVS nivel 2. Secretos en un gestor de secretos. TLS 1.2+. PCI DSS SAQ A: los datos de tarjeta solo pasan por los campos alojados de la pasarela. Los datos de documento de los pasajeros se cifran en reposo. |
| Confiabilidad de la venta | Cero emisiones duplicadas. Toda orden con pago capturado y sin tiquete se resuelve (emisión o reembolso) en menos de 15 minutos. Conciliación diaria sin descuadres abiertos por más de 48 horas. |
| Privacidad | Ley 1581 de 2012 y sus decretos reglamentarios. Registro Nacional de Bases de Datos ante la SIC si aplica. Minimización de datos. |
| Compatibilidad | iOS 16+, Android 9+. Las dos últimas versiones de Chrome, Safari, Firefox y Edge. |
| Accesibilidad | WCAG 2.2 AA en los flujos críticos. |
| Calidad | Cobertura de pruebas del 70 % o más en la lógica de dominio. Pruebas e2e verdes para hacer merge. Tasa de sesiones sin fallos de 99,5 % o más en móvil. |

---

## 8. Definition of Ready (DoR)

Una historia entra a un sprint cuando:
- Sigue el formato "Como… quiero… para…" y tiene criterios de aceptación verificables.
- Está estimada y mide 8 SP o menos.
- Tiene el diseño de UI aprobado (web y móvil, cuando aplique).
- Sus dependencias (API, proveedor, contenido) están resueltas o planificadas.

## 9. Definition of Done (DoD)

- El código está revisado y mergeado. CI en verde (lint, typecheck, pruebas unitarias y e2e).
- Cumple los criterios de aceptación, validados por QA y el PO en staging.
- Funciona en web y móvil (cuando aplique), en modo claro y oscuro, y pasa los chequeos de accesibilidad AA.
- Tiene eventos de analítica y monitoreo de errores.
- Los textos están externalizados y la documentación de API está actualizada.
- Está desplegada en staging detrás de un *feature flag* si no está lista para producción.

---

## 10. Roadmap por release

Velocidad supuesta: **45 SP por sprint de 2 semanas**, con un **20 % de reserva** para bugs, estabilización y deuda técnica (36 SP efectivos de backlog por sprint).

| Release | Meta | Ítems | SP (Must / Should / Could) | Sprints aprox. | Duración aprox. |
|---------|------|-------|-----------------------------|----------------|-----------------|
| **R1 — MVP** | Buscar, comparar y **comprar** vuelos en web, iOS y Android; pagos con tarjeta, PSE y Nequi; emisión confiable; postventa y soporte; alertas; cuenta; SEO base; cumplimiento como agencia. | 93 | **428** (381 / 47 / 0) | 12 (incluye el sprint 0) | ~6 meses |
| **R2 — Crecimiento** | Alojamientos y carros, equipaje y asientos, cambios de fecha, Explore, fechas flexibles, favoritos, Trips, búsqueda con IA, páginas de ruta, A/B. | 44 | **227** (5 / 196 / 26) | 7 | ~3,5 meses |
| **R3 — Diferenciación** | Predicción de precios, asistente de IA, importación de reservas por correo, estado de vuelos, patrocinados, widgets. | 13 | **87** (0 / 0 / 87) | 3 | ~1,5 meses |
| **Total** | | **150** | **742** | **22** | **~11 meses** |

**Propuesta de secuencia del R1**

| Sprint | Foco |
|--------|------|
| 0 | SP-01 (prueba de concepto con Duffel), SP-05, SP-06 (pasarela), SP-07 (legal), TE-01, TE-02, prototipo de UX |
| 1–2 | TE-03, TE-05, TE-06, TE-07, búsqueda de vuelos (HU-001 a HU-011) |
| 3–4 | Resultados y tarifas (HU-020 a HU-033), checkout (HU-300 a HU-305) |
| 5–6 | Pagos (HU-320 a HU-324, TE-22 a TE-25), orden en Duffel (TE-20, TE-21), facturación electrónica (HU-381) |
| 7–8 | Postventa (E19), atención al cliente (E20), cuenta (HU-080 a HU-085) |
| 9–10 | Alertas (HU-100 a HU-105, TE-11), backoffice y margen (HU-240, HU-220, HU-221), SEO (HU-200, HU-201, TE-12) |
| 11 | Legal y cumplimiento (E15, E21), móvil nativo (E16), e2e (TE-09), publicación en tiendas y beta cerrada con ventas reales limitadas |

> **Hito sugerido:** beta cerrada en la semana 22 (con tope de ventas diarias) y lanzamiento público del MVP en la semana 24.

---

## 11. Riesgos principales

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| La acreditación de Duffel (*Managed Content*) no cubre la venta a clientes en Colombia, o lo hace con restricciones. | Bloquea el modelo de venta. | Confirmarlo por escrito con Duffel en SP-01, antes del sprint 3. Plan B: un consolidador aéreo local o la acreditación IATA propia. |
| Cobertura incompleta de las aerolíneas de bajo costo colombianas (Wingo, Clic). | Los resultados se ven más caros que en la competencia. | Medir la cobertura en SP-01. Buscar acuerdos directos con esas aerolíneas. |
| Se cobra al cliente y la emisión falla. | Dinero retenido sin tiquete: reclamos ante la SIC y pérdida de confianza. | TE-22 (máquina de estados con reembolso automático), TE-20 (idempotencia) y alertas en tiempo real. |
| Variación del dólar entre el cobro en COP y el pago a Duffel en USD. | Margen negativo en cada reserva. | TE-25 (tasa fija con margen), saldo prepagado (TE-24) y revisión semanal del margen cambiario. |
| Fraude con tarjeta y contracargos. | Pérdidas directas y riesgo de perder la pasarela. | HU-324, 3DS, revisión manual y meta de contracargos por debajo del 0,5 %. |
| Capital de trabajo: saldo prepagado en Duffel frente a la liquidación tardía de la pasarela. | La venta se frena por falta de caja. | Proyección de caja semanal y negociación de los plazos de liquidación en SP-06. |
| Exceso de búsquedas sin reservas en Duffel (más de 1.500 búsquedas por reserva). | Costo de US$0,005 por búsqueda excedente. | Caché corta (TE-06), anti-bots (TE-10) y monitoreo del ratio. |
| Obligaciones legales de agencia (RNT, DIAN, retracto) mal implementadas. | Sanciones y reclamos. | SP-07 antes del sprint 3 y revisión legal de E21. |
| Rechazo en la revisión de las tiendas de apps. | Retrasa el lanzamiento móvil. | HU-081, HU-085 y HU-283 cumplen las guías desde el diseño. Enviar a revisión con 2 semanas de margen. |

---

## 12. Métricas de éxito (North Star y apoyo)

- **North Star:** tiquetes emitidos por semana.
- Conversión de búsqueda a compra mayor o igual a 1,5 %, y de checkout iniciado a pago mayor o igual a 35 %.
- Margen neto por reserva (después de Duffel, pasarela y diferencia cambiaria).
- Tasa de emisiones fallidas por debajo del 0,5 % y contracargos por debajo del 0,5 %.
- Tiempo de primera respuesta en soporte menor a 15 minutos para emergencias.
- Recompra a 90 días.
- Calificación en las tiendas de 4,5 o más.
- Porcentaje de tráfico orgánico (SEO) sobre el total.
