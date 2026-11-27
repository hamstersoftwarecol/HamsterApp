import type { CreateOrderBody, Order, OrderStatus } from '@hamsterapp/core-api-client'
import type { ContactDraft, PassengerDraft } from './passengers'

/** Versión de las condiciones que acepta el viajero; se guarda con la orden (HU-303). */
export const TERMS_VERSION = '2026-11'

/** Cuerpo de POST /v1/orders. Se llama solo con el formulario ya validado. */
export const buildCreateOrderBody = (offerId: string, passengers: PassengerDraft[], contact: ContactDraft): CreateOrderBody => ({
  offerId,
  passengers: passengers.map((passenger) => ({
    type: passenger.type,
    givenName: passenger.givenName.trim(),
    familyName: passenger.familyName.trim(),
    bornOn: passenger.bornOn,
    gender: passenger.gender === 'f' ? 'f' : 'm',
    documentNumber: passenger.documentNumber.trim() || null,
  })),
  contact: { email: contact.email.trim(), phone: contact.phone.trim() },
  termsVersion: TERMS_VERSION,
  acceptedTerms: true,
})

/** Estados en los que el resultado todavía puede cambiar solo: la pantalla sigue consultando. */
const PENDING_STATUSES: ReadonlySet<OrderStatus> = new Set(['awaiting_payment', 'payment_approved', 'issuing'])
export const isOrderPending = (status: OrderStatus) => PENDING_STATUSES.has(status)

export type OrderStatusCopy = { tone: 'success' | 'pending' | 'error'; title: string; body: string }

/** Lo que ve el viajero en la confirmación (HU-305), en lenguaje claro. */
export const describeOrderStatus = (order: Pick<Order, 'status' | 'bookingReference' | 'contactEmail'>): OrderStatusCopy => {
  switch (order.status) {
    case 'issued':
      return { tone: 'success', title: '¡Listo, tienes tiquete!', body: `Tu código de reserva es ${order.bookingReference ?? ''}. Guárdalo: lo necesitas para hacer el check-in con la aerolínea.` }
    case 'payment_approved':
    case 'issuing':
      return { tone: 'pending', title: 'Pago aprobado. Emitiendo tu tiquete…', body: 'La aerolínea está confirmando la reserva. Suele tardar menos de un minuto.' }
    case 'awaiting_payment':
      return { tone: 'pending', title: 'Esperando la confirmación del pago', body: 'Si pagaste con PSE o Nequi, la confirmación puede tardar unos minutos. No pagues de nuevo.' }
    case 'payment_failed':
      return { tone: 'error', title: 'El pago no se aprobó', body: 'No se hizo ningún cobro. Puedes volver a buscar el vuelo e intentar con otro medio de pago.' }
    case 'expired':
      return { tone: 'error', title: 'La reserva venció', body: 'El tiempo para pagar terminó y la aerolínea liberó el precio. Busca de nuevo para ver tarifas actuales.' }
    case 'issue_failed_refund_pending':
      return { tone: 'error', title: 'No pudimos emitir tu tiquete', body: `Tu pago fue aprobado pero la aerolínea no confirmó la reserva. Te devolveremos el dinero completo; te contactaremos a ${order.contactEmail}.` }
  }
}

/** Ruta de la confirmación; Wompi agrega &id=<transacción> al volver. */
export const orderResultPath = (reference: string) => `/pago/resultado?${new URLSearchParams({ referencia: reference }).toString()}`
