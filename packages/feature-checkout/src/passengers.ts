import { findPlaceByCode } from '@hamsterapp/core-places'
import type { ApiFlightOffer } from '@hamsterapp/core-api-client'

export type PassengerType = 'adult' | 'child' | 'infant'
export type Gender = 'f' | 'm'

/** Datos de un pasajero tal como los pide la aerolínea (HU-301). */
export type PassengerDraft = {
  id: string
  type: PassengerType
  givenName: string
  familyName: string
  bornOn: string
  gender: Gender | ''
  documentNumber: string
}

export type ContactDraft = { email: string; phone: string }

export type PassengerField = 'givenName' | 'familyName' | 'bornOn' | 'gender' | 'documentNumber'
export type PassengerErrors = Partial<Record<PassengerField, string>>
export type ContactErrors = Partial<Record<keyof ContactDraft, string>>

export const PASSENGER_TYPE_LABELS: Record<PassengerType, string> = {
  adult: 'Adulto',
  child: 'Niño (2 a 11 años)',
  infant: 'Bebé (menor de 2 años)',
}

export const CHECKOUT_MESSAGES = {
  nameRequired: 'Escríbelo tal como aparece en el documento.',
  nameInvalid: 'Solo letras, espacios, guion o apóstrofo.',
  bornOnRequired: 'Elige la fecha de nacimiento.',
  bornOnFuture: 'La fecha no puede ser posterior a hoy.',
  adultAge: 'Un adulto debe tener 12 años o más el día del vuelo.',
  childAge: 'Un niño debe tener entre 2 y 11 años el día del vuelo.',
  infantAge: 'Un bebé debe tener menos de 2 años el día del vuelo.',
  genderRequired: 'Elige una opción, como figura en el documento.',
  documentRequired: 'Para vuelos internacionales se necesita el número de pasaporte.',
  documentInvalid: 'Usa entre 5 y 20 letras o números, sin espacios.',
  emailInvalid: 'Revisa el correo: ahí te enviamos la confirmación.',
  phoneInvalid: 'Escribe un celular válido, por ejemplo 300 123 4567.',
  termsRequired: 'Acepta las condiciones para continuar.',
  nameWarning: 'El nombre no se puede cambiar después de comprar.',
} as const

const NAME = /^[\p{L}][\p{L}' -]{0,39}$/u
const DOCUMENT = /^[A-Za-z0-9]{5,20}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const COLOMBIAN_MOBILE = /^(?:\+?57)?3\d{9}$/
const INTERNATIONAL_PHONE = /^\+[1-9]\d{7,14}$/

/** Un borrador por pasajero, en el orden adultos, niños, bebés. */
export const createPassengerDrafts = (counts: { adults: number; children: number; infants: number }): PassengerDraft[] =>
  (
    [
      ...Array.from({ length: counts.adults }, () => 'adult' as const),
      ...Array.from({ length: counts.children }, () => 'child' as const),
      ...Array.from({ length: counts.infants }, () => 'infant' as const),
    ] satisfies PassengerType[]
  ).map((type, index) => ({ id: `pasajero_${index + 1}`, type, givenName: '', familyName: '', bornOn: '', gender: '', documentNumber: '' }))

/** Años cumplidos en una fecha (ambas en AAAA-MM-DD). */
export const ageOn = (bornOn: string, onDate: string): number => {
  const [by, bm, bd] = bornOn.split('-').map(Number)
  const [y, m, d] = onDate.split('-').map(Number)
  if (!by || !bm || !bd || !y || !m || !d) return Number.NaN
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0)
}

const AGE_RULES: Record<PassengerType, { min: number; max: number; message: string }> = {
  adult: { min: 12, max: 120, message: CHECKOUT_MESSAGES.adultAge },
  child: { min: 2, max: 11, message: CHECKOUT_MESSAGES.childAge },
  infant: { min: 0, max: 1, message: CHECKOUT_MESSAGES.infantAge },
}

type ValidationContext = { today: string; lastTravelDate: string; international: boolean }

/**
 * Valida un pasajero (HU-301). La edad se mide el último día de viaje: así un bebé que cumple 2 años
 * antes del regreso se detecta antes de pagar, y no en el aeropuerto.
 */
export const validatePassenger = (passenger: PassengerDraft, context: ValidationContext): PassengerErrors => {
  const errors: PassengerErrors = {}
  const given = passenger.givenName.trim()
  const family = passenger.familyName.trim()
  if (!given) errors.givenName = CHECKOUT_MESSAGES.nameRequired
  else if (!NAME.test(given)) errors.givenName = CHECKOUT_MESSAGES.nameInvalid
  if (!family) errors.familyName = CHECKOUT_MESSAGES.nameRequired
  else if (!NAME.test(family)) errors.familyName = CHECKOUT_MESSAGES.nameInvalid

  if (!/^\d{4}-\d{2}-\d{2}$/.test(passenger.bornOn)) errors.bornOn = CHECKOUT_MESSAGES.bornOnRequired
  else if (passenger.bornOn > context.today) errors.bornOn = CHECKOUT_MESSAGES.bornOnFuture
  else {
    const rule = AGE_RULES[passenger.type]
    const age = ageOn(passenger.bornOn, context.lastTravelDate)
    if (!(age >= rule.min && age <= rule.max)) errors.bornOn = rule.message
  }

  if (!passenger.gender) errors.gender = CHECKOUT_MESSAGES.genderRequired

  const document = passenger.documentNumber.trim()
  if (context.international && !document) errors.documentNumber = CHECKOUT_MESSAGES.documentRequired
  else if (document && !DOCUMENT.test(document)) errors.documentNumber = CHECKOUT_MESSAGES.documentInvalid
  return errors
}

/** Contacto del comprador (HU-302): correo para la confirmación y celular para avisos urgentes. */
export const validateContact = (contact: ContactDraft): ContactErrors => {
  const errors: ContactErrors = {}
  if (!EMAIL.test(contact.email.trim())) errors.email = CHECKOUT_MESSAGES.emailInvalid
  const phone = contact.phone.replace(/[\s()-]/g, '')
  if (!COLOMBIAN_MOBILE.test(phone) && !INTERNATIONAL_PHONE.test(phone)) errors.phone = CHECKOUT_MESSAGES.phoneInvalid
  return errors
}

/** Internacional si algún aeropuerto del viaje no está en Colombia (o no está en el catálogo: se asume internacional). */
export const isInternationalTrip = (offer: Pick<ApiFlightOffer, 'itineraries'>): boolean =>
  offer.itineraries.some((itinerary) =>
    itinerary.segments.some((segment) =>
      [segment.origin, segment.destination].some((code) => findPlaceByCode(code)?.countryCode !== 'CO'),
    ),
  )

/** Último día de viaje: la fecha de salida del último tramo. */
export const lastTravelDate = (offer: Pick<ApiFlightOffer, 'itineraries'>): string =>
  offer.itineraries.at(-1)?.segments[0]?.departureAt.slice(0, 10) ?? ''
