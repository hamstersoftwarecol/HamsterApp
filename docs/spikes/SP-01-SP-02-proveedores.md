# SP-01 / SP-02 · Proveedores de vuelos y alojamientos

**Sprint:** 0 · **Fecha:** 26 de noviembre de 2026 · **Estado:** decisión tomada; la prueba de concepto con Duffel está lista y espera el token de prueba.

## Decisión (26 de noviembre de 2026)

**HamsterApp será una agencia de viajes online (OTA) que vende vuelos con Duffel**, en lugar de un metabuscador.

- **Por qué:** es la única vía abierta hoy para tener precios en vivo desde el primer día, y además da ingresos por reserva en lugar de por clic.
- **Qué implica:** checkout, pagos locales, emisión, postventa, soporte y cumplimiento como agencia (RNT, DIAN y derechos del pasajero). El backlog pasó a la v2.0 con las épicas E17 a E21. El R1 sube de 305 a 428 SP (unos 6 meses).
- **Ya hecho:** adaptador de Duffel con el SDK oficial (`apps/backend/src/providers/duffel/`), con pruebas del mapeo de ofertas, y el script `pnpm --filter @hamsterapp/backend poc:duffel`, que mide ofertas, latencia y aerolíneas en BOG–MDE, BOG–CTG, CLO–BOG y BOG–MIA.
- **Por confirmar con Duffel, por escrito:** que su acreditación (*Managed Content*) permite vender a clientes en Colombia. Las fuentes públicas mencionan acreditación en Australia, Francia, Irlanda, Reino Unido y Estados Unidos. Si no cubre Colombia, el plan B es un consolidador aéreo local o la acreditación IATA propia.
- **Fuentes de la decisión:** [Duffel: regulaciones para empezar un negocio de viajes](https://duffel.com/blog/start-a-travel-business-regulations), [Duffel: red de agencias acreditadas](https://duffel.com/blog/benefits-of-using-duffel-content-services-duffels-accredited-agency-network), [Duffel: precios](https://duffel.com/pricing). Sobre retracto y desistimiento en Colombia: [Asuntos Legales](https://www.asuntoslegales.com.co/consultorio/el-derecho-de-retracto-en-el-caso-de-los-tiquetes-aereos-3278858), [Universidad del Rosario](https://revistas.urosario.edu.co/index.php/sociojuridicos/article/view/7474/7528), [Uniandes](https://semillerodecontratos.uniandes.edu.co/branding/blog-contractual/45-regulacion-transitoria-del-derecho-de-retracto-y-desistimiento-en-los-sectores-turismo-y-aereo-volando-por-encima-de-los-derechos-de-los-consumidores). El estado vigente del retracto aéreo (suspendido provisionalmente por el Consejo de Estado, según Asuntos Legales) se confirma en SP-07.

El análisis original, escrito para el modelo de metabuscador, sigue abajo como referencia.

## Resumen

1. **Las APIs de búsqueda en vivo que usa un metabuscador están cerradas para proyectos nuevos.** Skyscanner pide más de 100.000 visitas al mes y la Search API de Aviasales pide 50.000 usuarios activos al mes. Amadeus cerró su portal de autoservicio el 17 de julio de 2026 y Kiwi (Tequila) ya no acepta registros.
2. **Lo que sí está abierto hoy:** la **Data API de Travelpayouts/Aviasales**, gratuita y con precios en caché, y **Duffel**, con búsqueda en vivo pero pensada para *vender* pasajes, no para redirigir.
3. **En alojamientos no hay ninguna API de datos abierta.** Hotellook cerró el 20 de octubre de 2025. Las APIs de Booking.com y Expedia exigen contrato de partner.
4. **Consecuencia para el MVP:** el R1 no puede ofrecer una comparación en vivo entre muchos proveedores, que es lo que hace Kayak. Recomiendo un MVP de **precios indicativos con salida al afiliado** y crecer hacia la comparación en vivo cuando el tráfico abra las APIs. Esto cambia historias del R1 (ver "Impacto en el backlog").

## Vuelos

| Proveedor | Tipo de dato | Acceso hoy | Costo | Encaje con el modelo comparador |
|-----------|--------------|------------|-------|---------------------------------|
| **Travelpayouts · Aviasales Data API** | Precios en caché de búsquedas de otros usuarios (según un tercero, hasta 7 días de antigüedad) | Abierto: registro gratuito en Travelpayouts + programa Aviasales | Gratis para partners, con límite de peticiones por minuto. Ingreso por comisión de afiliado. | **Alto para el MVP**: calendario de precios, Explore y páginas SEO, con salida al afiliado. No sirve para precio exacto en vivo. |
| **Travelpayouts · Aviasales Search API** | Búsqueda en vivo | Cerrado hasta tener **50.000 usuarios activos al mes**; se aprueba caso a caso | Sin dato | Alto cuando haya tráfico (R2–R3). |
| **Skyscanner Travel API** | Búsqueda en vivo | Partners con **más de 100.000 visitas al mes** y afinidad de marca; revisión caso a caso | Según una guía, sin cobro por llamada para partners aprobados | Alto, pero tarde. Un tercero reporta que prohíbe guardar precios en caché, lo que choca con TE-06. |
| **Duffel** | Búsqueda en vivo y reserva (NDC). Incluye **Avianca** y **LATAM** (LATAM Colombia desde 2022). | Abierto: modo de prueba gratis, con datos simulados | US$3 por orden + 1 % en contenido gestionado + US$2 por servicio adicional pagado. Si no hay reservas, **cada búsqueda cuesta US$0,005**. | **Bajo como comparador** (no paga comisión por redirigir). **Alto si HamsterApp decide vender** pasajes (modelo agencia online). |
| **Amadeus Self-Service** | — | **Cerrado** el 17 de julio de 2026; solo queda Amadeus Enterprise con contrato comercial | Contrato | Descartado para el MVP. |
| **Kiwi.com Tequila** | — | Sin registro abierto | — | Descartado. |
| Servicios que copian Google Flights (p. ej. en Apify) | Datos extraídos de terceros | Abierto | Por uso | **Rechazado**: riesgo legal y de términos de uso, y se rompen con facilidad. Va contra el supuesto S3 del backlog. |

**Sin verificar:** la cobertura de las aerolíneas de bajo costo colombianas (**Wingo** y **Clic**) en Travelpayouts y en Duffel. Ninguna fuente lo confirma. Se mide en cuanto existan las credenciales (ver "Próximos pasos").

## Alojamientos

| Proveedor | Acceso hoy | Notas |
|-----------|------------|-------|
| **Hotellook (Travelpayouts)** | **Cerrado** el 20 de octubre de 2025 | Travelpayouts dice que por ahora ninguna otra marca de hoteles ofrece API a sus partners. |
| **Booking.com Demand API** | Requiere estatus de *Managed Affiliate Partner*, contrato firmado y acceso habilitado por un gerente de cuenta (según una fuente, desde el 30 de julio de 2026) | Es el objetivo para el R2. Conviene aplicar ya, porque la aprobación toma tiempo. |
| **Expedia Rapid API** | Acuerdo comercial con Expedia Partner Solutions y certificación; orientado a agencias y plataformas *white label* | Alternativa o complemento a Booking. |
| **Enlaces de afiliado** (Booking.com y otras marcas del catálogo de Travelpayouts) | Abierto | Sin datos: solo se redirige la búsqueda al sitio del proveedor con los parámetros del usuario. Sirve para el R1. |

## Recomendación

**Fase 1 (R1, MVP): "precios indicativos + salida al afiliado"**
- **Vuelos:** Aviasales Data API para mostrar el precio más bajo conocido por ruta y fecha, siempre con su antigüedad ("visto hace 2 días"). El botón **"Ver precio actual"** lleva al afiliado con un deep link. Esto encaja con HU-010 (calendario), HU-160 (Explore) y HU-201 (páginas SEO), que se vuelven **más** valiosas en este modelo.
- **Alojamientos:** buscador propio que redirige a Booking.com (u otra marca afiliada) con destino, fechas y huéspedes ya cargados, más contenido propio por destino.
- **En paralelo:** aplicar a Booking.com Managed Affiliate y a Expedia Partner Solutions desde ya.

**Fase 2 (al llegar a ~50.000 usuarios activos al mes):** solicitar la Aviasales Search API. Desde ahí, resultados en vivo y comparación entre proveedores (HU-021, HU-029).

**Fase 3 (más de 100.000 visitas al mes):** solicitar la Skyscanner Travel API y las APIs de hoteles aprobadas.

**Decisión de negocio que conviene tomar ahora:** si HamsterApp quiere comparar en vivo desde el día uno, la única vía abierta es **Duffel**, y eso implica **vender** pasajes (modelo agencia online: pagos, emisión, servicio al cliente y responsabilidad frente al pasajero). Es el escenario S1 = falso del backlog, que multiplica el alcance entre 2 y 3 veces.

## Impacto en el backlog (para aprobar)

| Historia | Cambio propuesto |
|----------|------------------|
| HU-020, HU-021 | En el R1, los resultados son precios en caché con su antigüedad y un CTA de "Ver precio actual". La carga progresiva entre proveedores pasa al R2. |
| HU-029 | La comparación entre proveedores pasa al R2 (depende de la Search API). |
| HU-031 | Sube de importancia: la antigüedad del precio se muestra siempre en el R1. |
| HU-010, HU-160, HU-161 | Se considera subirlas al R1: son lo que la Data API hace bien y diferencian el producto. |
| HU-041 a HU-046 | En el R1, el alojamiento queda como buscador más redirección; la lista y la comparación pasan al R2, según la aprobación de Booking o Expedia. |
| TE-05 | El primer adaptador es Aviasales Data API. El contrato `FlightOffer` / `ProviderPrice` en `packages/core-types` ya incluye `isCachedPrice` y `priceObservedAt`. |
| Riesgos | Agregar: "Amadeus Self-Service cerrado" y "APIs en vivo condicionadas al tráfico". |

## Próximos pasos (necesitan acción tuya)

1. **Crear la cuenta de Travelpayouts** y unirse al programa Aviasales, para obtener el token de la Data API. *(La creación de cuentas la haces tú; luego configuro el adaptador.)*
2. **Crear una cuenta de prueba en Duffel**, solo si quieres evaluar el camino de agencia online.
3. **Aplicar a Booking.com Affiliate Partner Programme** (con miras a Managed Affiliate) y a **Expedia Partner Solutions**.
4. Con el token de Travelpayouts: prueba de concepto BOG–MDE y BOG–MIA, y medición de cobertura de Wingo y Clic.

## Fuentes

- Cierre de Amadeus Self-Service: [AirLabs](https://airlabs.co/amadeus-self-service-api-shutdown), [ReservationHub](https://www.reservationhub.net/amadeus-self-service-api-alternative), [FlightPowers](https://flightpowers.com/guides/amadeus-self-service-alternatives), [Tripgic](https://www.tripgic.com/playbook/amadeus-api-shutdown-migration/)
- Travelpayouts / Aviasales: [Acceso a la Search API](https://support.travelpayouts.com/hc/en-us/articles/210995808-How-to-get-access-to-the-Aviasales-Search-API), [FAQ Aviasales API](https://support.travelpayouts.com/hc/en-us/articles/204529267-FAQ-about-Aviasales-API), [Data API v1](https://travelpayouts.github.io/slate/), [Cierre de Hotellook](https://support.travelpayouts.com/hc/en-us/articles/29534131568530-FAQ-on-the-closure-of-Hotellook)
- Duffel: [Precios](https://duffel.com/pricing), [LATAM en Duffel](https://duffel.com/blog/latam-joins-duffel), [Changelog LATAM](https://changelog.duffel.com/announcements/latam-is-now-live-on-duffel), [Avianca en Duffel](https://duffel.com/flights/airlines/avianca), [FlightPowers sobre costos](https://flightpowers.com/compare/duffel)
- Skyscanner: [Criterios de aceptación de la Travel API](https://skyscannerpartnersupport.zendesk.com/hc/en-us/articles/10881149122717-What-is-the-acceptance-criteria-for-the-Travel-API), [Ignav](https://ignav.com/docs/skyscanner-api-access)
- Hoteles: [Booking.com Demand API](https://developers.booking.com/demand/docs/open-api/demand-api), [Vorplabs sobre el acceso](https://vorplabs.com/agent-tools/booking-demand-api), [Tripgic: proveedores de hoteles](https://www.tripgic.com/playbook/hotel-api-providers/)

> Varias fuentes son blogs de terceros, y algunas venden alternativas propias. Las condiciones (umbrales, precios, comisiones) deben confirmarse en los portales oficiales al crear las cuentas.
