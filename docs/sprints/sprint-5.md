# Sprint 5 · Pago con Wompi y emisión

**Objetivo:** el viajero paga en pesos con Wompi (tarjeta, PSE o Nequi), la aerolínea emite el tiquete a través de Duffel y recibe la confirmación con su código de reserva. Si algo falla después de cobrar, la orden queda marcada para reembolso y nunca se emite dos veces.

**Pasarela elegida:** Wompi (Bancolombia), por el costo y el soporte nativo de PSE y Nequi para clientes colombianos.

**Capacidad:** 36 SP efectivos.

| ID | Historia / tarea | SP |
|----|------------------|----|
| TE-27 | Base de datos de órdenes y pagos (Drizzle; PGlite en desarrollo y pruebas, Postgres en producción) | 5 |
| TE-25 | Cotización en COP con tasa fija y margen configurable, registrada en cada orden | 5 |
| TE-22 | Máquina de estados de la orden: crear → pago → emisión → emitida, o pago fallido / reembolso pendiente | 8 |
| HU-320/321/322 | Pagar con tarjeta, PSE o Nequi en el checkout web de Wompi (los datos de tarjeta nunca pasan por HamsterApp) | 8 |
| TE-20 | Crear la orden en Duffel de forma idempotente | 5 |
| HU-305 | Confirmación con el localizador, en web y móvil | 5 |
| **Total** | | **36** |

**Pasa al sprint 6:** reembolso automático por API de Wompi cuando falla la emisión (hoy queda marcado y alertado), antifraude (HU-324), conciliación diaria (TE-23), saldo de Duffel (TE-24), webhooks de Duffel (TE-21), correo de confirmación y facturación electrónica (HU-381).

## Decisiones

- **La fuente de verdad del pago es el evento de Wompi** (`transaction.updated`, con checksum verificado). La redirección del navegador solo sirve para mostrar el resultado. Como en desarrollo local el webhook no llega a `localhost`, la consulta de estado también verifica la transacción contra la API de Wompi con la llave privada.
- **Firma de integridad** SHA-256 de `referencia + monto + moneda + vencimiento + secreto`, calculada solo en el servidor. El checkout de Wompi vence a la misma hora que la oferta de la aerolínea.
- **Idempotencia:** la emisión solo arranca con un cambio de estado atómico en la base (`pago_aprobado → emitiendo`). Un evento repetido o una consulta en paralelo no puede emitir dos veces.
- **Monto:** se valida que el monto aprobado por Wompi sea exactamente el de la orden antes de emitir.
- **Sin llaves de Wompi** (`PAYMENT_PROVIDER=demo`, solo fuera de producción): una página de pago de demostración permite aprobar o rechazar. Todo queda marcado como demostración.
- **Datos personales:** los pasajeros se guardan en la orden porque la aerolínea los necesita para emitir. El cifrado de los documentos en reposo es parte del sprint 6 (requisito no funcional de seguridad).

## Resultado

Completado: 36 de 36 SP.

**Flujo de compra:** buscar → elegir tarifa → datos de pasajeros → **Pagar $ …** → checkout de Wompi (o página de demostración) → confirmación con el código de reserva. Se probó de punta a punta en la web (navegador) y en iOS (simulador, con el checkout abierto en el navegador de la app).

**Backend**
- `src/database`: esquema Drizzle (`orders`, `order_events`) con migración generada. Usa PGlite (Postgres embebido) en desarrollo y pruebas y Postgres con `DATABASE_URL`.
- `src/pricing/cop-quote.ts` (TE-25): pasa a pesos con aritmética entera y redondea hacia arriba al peso. La tasa y el margen quedan guardados en cada orden. `GET /v1/offers/:id` ahora devuelve el total en pesos.
- `src/orders` (TE-22, TE-20):
  - Máquina de estados con `order_events`.
  - Transición atómica con `UPDATE … WHERE status IN (…)`; la prueba confirma que de dos emisiones simultáneas solo una gana.
  - Si el monto aprobado no coincide, no se emite.
  - Si falla la emisión, la orden queda en `issue_failed_refund_pending`.
  - Una orden sin pago vence con la oferta.
- `src/payments` (HU-320/321/322):
  - Firma de integridad y URL del Web Checkout, con vencimiento.
  - Consulta de la transacción con la llave privada.
  - Verificación del checksum de los eventos.
  - Pasarela de demostración.
- Duffel: la oferta ahora trae los ids de pasajero. La orden instantánea se paga con el saldo de Duffel, con título según género, teléfono E.164 y cada bebé asignado a un adulto.

**Web y móvil**
- Botón **Pagar** con el total en pesos y una nota de la conversión.
- Página `/pago/resultado` en la web y pantalla `confirmacion` en el móvil, que consultan el estado cada 3 s mientras el resultado pueda cambiar.
- En el móvil, el pago se abre con `expo-web-browser`.

**Pruebas:**
- 71 pruebas del backend (8 de ellas sobre PGlite).
- 30 e2e: compra completa con la API simulada y pago rechazado.
- Pruebas de `feature-checkout` para el cuerpo de la orden y los textos de estado.

## Pendientes y riesgos

- **Checksum de eventos de Wompi:** la documentación muestra el checksum `3476DDA5…`, pero su propia cadena de ejemplo produce `5A18EC5E…`. La implementación sigue el algoritmo documentado. Hay que confirmarla con un evento real del sandbox antes de producción.
- **Consulta por referencia sin sesión:** se muestran los nombres y el correo enmascarado, nunca documentos. La referencia tiene 40 bits aleatorios. En el sprint 6 se agrega un token de acceso a la orden en el enlace.
- **Emisión síncrona dentro del webhook:** si Duffel tarda más que el tiempo de espera de Wompi, Wompi reintenta y el reintento no tiene efecto gracias a la idempotencia. Pasar la emisión a una cola es parte de TE-21.
- **Móvil:** el regreso de Wompi se muestra dentro del navegador de la app. Al cerrarlo, la app consulta la orden, que el evento de Wompi ya actualizó.
- **Sin correo de confirmación todavía:** los textos no prometen un correo. El correo llega en el sprint 6.
