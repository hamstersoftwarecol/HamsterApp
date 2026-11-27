import { describe, expect, it } from 'vitest'
import { checkoutPath } from './index'
import { offerCountdown, priceChange } from './offerStatus'
import {
  ageOn,
  createPassengerDrafts,
  isInternationalTrip,
  lastTravelDate,
  validateContact,
  validatePassenger,
  type PassengerDraft,
} from './passengers'

const context = { today: '2026-11-27', lastTravelDate: '2027-01-12', international: false }
const adult: PassengerDraft = {
  id: 'pasajero_1',
  type: 'adult',
  givenName: 'María José',
  familyName: "Pérez D'Alessandro",
  bornOn: '1990-05-14',
  gender: 'f',
  documentNumber: '',
}

const trip = (codes: string[][]) => ({
  itineraries: codes.map((leg, index) => ({
    durationMinutes: null,
    fareBrandName: null,
    baggage: { carryOn: null, checked: null },
    segments: leg.slice(1).map((destination, i) => ({
      marketingCarrier: 'AV',
      marketingCarrierName: 'Avianca',
      operatingCarrierName: 'Avianca',
      flightNumber: '1',
      origin: leg[i]!,
      destination,
      departureAt: `2027-01-${String(8 + index * 4).padStart(2, '0')}T07:00:00`,
      arrivalAt: `2027-01-${String(8 + index * 4).padStart(2, '0')}T09:00:00`,
      durationMinutes: null,
      aircraftName: null,
    })),
  })),
})

describe('pasajeros (HU-301)', () => {
  it('crea un borrador por pasajero en orden', () => {
    expect(createPassengerDrafts({ adults: 2, children: 1, infants: 1 }).map((p) => p.type)).toEqual(['adult', 'adult', 'child', 'infant'])
  })

  it('acepta nombres con tildes, espacios, guiones y apóstrofos', () => {
    expect(validatePassenger(adult, context)).toEqual({})
  })

  it('pide los datos obligatorios con mensajes en español', () => {
    const errors = validatePassenger({ ...adult, givenName: ' ', familyName: 'P3rez', bornOn: '', gender: '' }, context)
    expect(errors).toEqual({
      givenName: 'Escríbelo tal como aparece en el documento.',
      familyName: 'Solo letras, espacios, guion o apóstrofo.',
      bornOn: 'Elige la fecha de nacimiento.',
      gender: 'Elige una opción, como figura en el documento.',
    })
  })

  it('valida la edad según el tipo el último día de viaje', () => {
    expect(validatePassenger({ ...adult, bornOn: '2016-01-01' }, context).bornOn).toMatch(/12 años o más/)
    expect(validatePassenger({ ...adult, type: 'child', bornOn: '2018-03-01' }, context)).toEqual({})
    // Cumple 2 años el 10 de enero, antes del regreso del 12: ya no viaja como bebé.
    expect(validatePassenger({ ...adult, type: 'infant', bornOn: '2025-01-10' }, context).bornOn).toMatch(/menos de 2 años/)
    expect(validatePassenger({ ...adult, bornOn: '2027-01-01' }, context).bornOn).toMatch(/posterior a hoy/)
  })

  it('exige pasaporte en viajes internacionales', () => {
    expect(validatePassenger(adult, { ...context, international: true }).documentNumber).toMatch(/pasaporte/)
    expect(validatePassenger({ ...adult, documentNumber: 'AB123456' }, { ...context, international: true })).toEqual({})
    expect(validatePassenger({ ...adult, documentNumber: 'AB 12' }, context).documentNumber).toMatch(/entre 5 y 20/)
  })

  it('calcula la edad cumplida', () => {
    expect(ageOn('2000-01-12', '2027-01-12')).toBe(27)
    expect(ageOn('2000-01-13', '2027-01-12')).toBe(26)
  })
})

describe('contacto (HU-302)', () => {
  it('acepta correo y celular colombiano o internacional', () => {
    expect(validateContact({ email: 'laura@correo.co', phone: '300 123 4567' })).toEqual({})
    expect(validateContact({ email: 'laura@correo.co', phone: '+573001234567' })).toEqual({})
    expect(validateContact({ email: 'laura@correo.co', phone: '+13055551234' })).toEqual({})
  })

  it('rechaza correo y celular inválidos', () => {
    expect(Object.keys(validateContact({ email: 'laura@', phone: '601 123 4567' })).sort()).toEqual(['email', 'phone'])
  })
})

describe('viaje', () => {
  it('detecta viajes internacionales y el último día de viaje', () => {
    expect(isInternationalTrip(trip([['CLO', 'CTG'], ['CTG', 'CLO']]))).toBe(false)
    expect(isInternationalTrip(trip([['BOG', 'PTY', 'MIA']]))).toBe(true)
    expect(lastTravelDate(trip([['CLO', 'CTG'], ['CTG', 'CLO']]))).toBe('2027-01-12')
  })
})

describe('estado de la oferta (HU-300, HU-304)', () => {
  const now = Date.parse('2026-11-27T12:00:00Z')

  it('cuenta el tiempo restante y avisa en los últimos 5 minutos', () => {
    expect(offerCountdown('2026-11-27T12:14:05Z', now)).toEqual({ state: 'active', label: '14:05', secondsLeft: 845 })
    expect(offerCountdown('2026-11-27T12:04:59Z', now).state).toBe('warning')
    expect(offerCountdown('2026-11-27T11:59:00Z', now)).toEqual({ state: 'expired', label: '00:00', secondsLeft: 0 })
  })

  it('detecta cambios de precio', () => {
    expect(priceChange(10_000, 10_000)).toEqual({ changed: false, differenceMinor: 0 })
    expect(priceChange(10_000, 11_500)).toEqual({ changed: true, differenceMinor: 1_500 })
    expect(priceChange(null, 11_500).changed).toBe(false)
  })

  it('arma la ruta del checkout con el precio visto y la búsqueda', () => {
    expect(checkoutPath('off_1', 10_000, 'desde=CLO&hacia=CTG')).toBe('/checkout?oferta=off_1&visto=10000&busqueda=desde%3DCLO%26hacia%3DCTG')
  })
})
