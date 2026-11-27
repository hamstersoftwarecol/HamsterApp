'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { offerCountdown } from '../offerStatus'
import {
  CHECKOUT_MESSAGES,
  createPassengerDrafts,
  validateContact,
  validatePassenger,
  type ContactDraft,
  type ContactErrors,
  type PassengerDraft,
  type PassengerErrors,
} from '../passengers'

type CheckoutContext = { today: string; lastTravelDate: string; international: boolean }

export type CheckoutErrors = {
  passengers: Record<string, PassengerErrors>
  contact: ContactErrors
  terms?: string
}

const hasErrors = (errors: CheckoutErrors) =>
  Object.values(errors.passengers).some((fields) => Object.keys(fields).length > 0) ||
  Object.keys(errors.contact).length > 0 ||
  Boolean(errors.terms)

/** Estado del checkout (HU-301, HU-302, HU-303). Los datos viven solo en memoria hasta crear la orden. */
export const useCheckoutForm = (counts: { adults: number; children: number; infants: number }, context: CheckoutContext) => {
  const [passengers, setPassengers] = useState<PassengerDraft[]>(() => createPassengerDrafts(counts))
  const [contact, setContact] = useState<ContactDraft>({ email: '', phone: '' })
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const errors = useMemo<CheckoutErrors>(
    () => ({
      passengers: Object.fromEntries(passengers.map((passenger) => [passenger.id, validatePassenger(passenger, context)])),
      contact: validateContact(contact),
      terms: acceptedTerms ? undefined : CHECKOUT_MESSAGES.termsRequired,
    }),
    [passengers, contact, acceptedTerms, context],
  )

  const updatePassenger = useCallback((id: string, changes: Partial<PassengerDraft>) => {
    setPassengers((current) => current.map((passenger) => (passenger.id === id ? { ...passenger, ...changes } : passenger)))
  }, [])

  const updateContact = useCallback((changes: Partial<ContactDraft>) => setContact((current) => ({ ...current, ...changes })), [])

  /** Marca el formulario como enviado (muestra los errores) y dice si está listo para pagar. */
  const submit = useCallback(() => {
    setSubmitted(true)
    return !hasErrors(errors)
  }, [errors])

  return {
    passengers,
    contact,
    acceptedTerms,
    errors: submitted ? errors : { passengers: {}, contact: {} },
    isComplete: !hasErrors(errors),
    updatePassenger,
    updateContact,
    setAcceptedTerms,
    submit,
  }
}

/** Contador de la oferta que se actualiza cada segundo (HU-304). */
export const useOfferCountdown = (expiresAt: string | null) => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!expiresAt) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [expiresAt])
  return expiresAt ? offerCountdown(expiresAt, now) : null
}
