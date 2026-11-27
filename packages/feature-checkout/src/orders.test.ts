import { describe, expect, it } from 'vitest'
import { buildCreateOrderBody, describeOrderStatus, isOrderPending, orderResultPath } from './orders'

describe('buildCreateOrderBody', () => {
  it('limpia espacios y envía documento nulo si no se pidió', () => {
    const body = buildCreateOrderBody(
      'off_1',
      [{ id: 'pasajero_1', type: 'adult', givenName: ' Ana ', familyName: 'Ruiz ', bornOn: '1990-05-01', gender: 'f', documentNumber: '' }],
      { email: ' ana@correo.co', phone: '300 123 4567' },
    )
    expect(body).toEqual({
      offerId: 'off_1',
      passengers: [{ type: 'adult', givenName: 'Ana', familyName: 'Ruiz', bornOn: '1990-05-01', gender: 'f', documentNumber: null }],
      contact: { email: 'ana@correo.co', phone: '300 123 4567' },
      termsVersion: '2026-11',
      acceptedTerms: true,
    })
  })
})

describe('estado de la orden (HU-305)', () => {
  it('sigue consultando solo mientras el resultado puede cambiar', () => {
    expect(isOrderPending('issuing')).toBe(true)
    expect(isOrderPending('issued')).toBe(false)
    expect(isOrderPending('payment_failed')).toBe(false)
  })

  it('muestra el código de reserva al emitir', () => {
    const copy = describeOrderStatus({ status: 'issued', bookingReference: 'ABC123', contactEmail: 'an•@correo.co' })
    expect(copy).toMatchObject({ tone: 'success' })
    expect(copy.body).toContain('ABC123')
  })

  it('arma la ruta de la confirmación', () => expect(orderResultPath('HMS-ABC12345')).toBe('/pago/resultado?referencia=HMS-ABC12345'))
})
