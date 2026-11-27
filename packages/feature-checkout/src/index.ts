export {
  CHECKOUT_MESSAGES,
  PASSENGER_TYPE_LABELS,
  ageOn,
  createPassengerDrafts,
  isInternationalTrip,
  lastTravelDate,
  validateContact,
  validatePassenger,
} from './passengers'
export type { ContactDraft, ContactErrors, Gender, PassengerDraft, PassengerErrors, PassengerField, PassengerType } from './passengers'
export { offerCountdown, priceChange } from './offerStatus'
export type { Countdown } from './offerStatus'
export { useCheckoutForm, useOfferCountdown } from './hooks/useCheckoutForm'
export type { CheckoutErrors } from './hooks/useCheckoutForm'
export { useOfferDetail } from './hooks/useOfferDetail'
export type { OfferDetailState } from './hooks/useOfferDetail'

/** Ruta del checkout de una oferta, con el precio que vio el viajero para detectar cambios (HU-030, HU-300). */
export const checkoutPath = (offerId: string, seenTotalMinor: number, searchParams: string) =>
  `/checkout?${new URLSearchParams({ oferta: offerId, visto: String(seenTotalMinor), busqueda: searchParams }).toString()}`

export { TERMS_VERSION, buildCreateOrderBody, describeOrderStatus, isOrderPending, orderResultPath } from './orders'
export type { OrderStatusCopy } from './orders'
export { useOrderStatus, usePlaceOrder } from './hooks/useOrder'
export type { OrderState } from './hooks/useOrder'
