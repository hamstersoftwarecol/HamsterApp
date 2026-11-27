import { expect, test, type Page, type Route } from '@playwright/test'

const SEARCH = 'desde=CLO&hacia=CTG&salida=2027-01-08&adultos=1&ninos=1'

const segment = (departureAt: string, arrivalAt: string) => ({
  marketingCarrier: 'AV',
  marketingCarrierName: 'Avianca',
  operatingCarrierName: 'Avianca',
  flightNumber: '9312',
  origin: 'CLO',
  destination: 'CTG',
  departureAt,
  arrivalAt,
  durationMinutes: 90,
  aircraftName: 'Airbus A320',
})

const fareOffer = (id: string, brand: string, price: number, checked: number, change: { allowed: boolean; penaltyMinor: number | null }) => ({
  id,
  providerId: 'duffel',
  ownerAirline: 'AV',
  ownerAirlineName: 'Avianca',
  ownerLogoUrl: null,
  totalAmountMinor: price,
  currency: 'USD',
  passengerCount: 2,
  passengers: [{ id: 'pas_1', type: 'adult' as const }],
  expiresAt: new Date(Date.now() + 20 * 60_000).toISOString(),
  priceObservedAt: new Date().toISOString(),
  conditions: {
    refundBeforeDeparture: { allowed: false, penaltyMinor: null, penaltyCurrency: null },
    changeBeforeDeparture: { ...change, penaltyCurrency: 'USD' },
  },
  itineraries: [{ durationMinutes: 90, fareBrandName: brand, baggage: { carryOn: 1, checked }, segments: [segment('2027-01-08T07:15:00', '2027-01-08T08:45:00')] }],
})

const BASIC = fareOffer('off_basic', 'Basic', 20_000, 0, { allowed: false, penaltyMinor: null })
const CLASSIC = fareOffer('off_classic', 'Classic', 26_000, 1, { allowed: true, penaltyMinor: 4_500 })

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST' }

const json = (route: Route, status: number, body: unknown) =>
  route.request().method() === 'OPTIONS'
    ? route.fulfill({ status: 204, headers: CORS })
    : route.fulfill({ status, contentType: 'application/json', headers: CORS, body: JSON.stringify(body) })

const PAY_BUTTON = /^Pagar \$/

const mockApi = async (page: Page, offerDetail: (route: Route) => Promise<void>) => {
  await page.route('**/v1/flights/search', (route) =>
    json(route, 200, { offers: [BASIC, CLASSIC], meta: { providerId: 'duffel', cached: false, searchedAt: new Date().toISOString(), latencyMs: 80 } }),
  )
  await page.route('**/v1/offers/**', offerDetail)
}

const detailFor = (offer: typeof CLASSIC, totalAmountMinor = offer.totalAmountMinor) => ({
  offer: { ...offer, totalAmountMinor },
  // TE-25: 4.000 pesos por dólar, sin margen, y $ 20.000 de cargo de servicio.
  pricing: {
    offerTotalMinor: totalAmountMinor,
    offerCurrency: 'USD',
    fxRate: 4000,
    fxMarginPercent: 0,
    airfareMinor: totalAmountMinor * 4000,
    serviceFeeMinor: 2_000_000,
    totalMinor: totalAmountMinor * 4000 + 2_000_000,
    currency: 'COP',
  },
  checkedAt: new Date().toISOString(),
})

const ORDER = {
  reference: 'HMS-PRUEBA23',
  status: 'issued',
  offer: CLASSIC,
  pricing: { airfareMinor: 104_000_000, serviceFeeMinor: 2_000_000, totalMinor: 106_000_000, currency: 'COP' },
  passengers: [
    { type: 'adult', fullName: 'María José Pérez' },
    { type: 'child', fullName: 'Tomás Pérez' },
  ],
  contactEmail: 'ma•••@correo.co',
  offerExpiresAt: new Date(Date.now() + 20 * 60_000).toISOString(),
  checkoutUrl: null,
  paymentMethod: 'CARD',
  bookingReference: 'XK7Q2B',
  isDemo: false,
}

test.describe('Tarifas y checkout (HU-029, HU-030, HU-300 a HU-304)', () => {
  test('elige una tarifa, completa pasajeros y contacto, y revisa el desglose', async ({ page }) => {
    await mockApi(page, (route) => json(route, 200, detailFor(CLASSIC)))
    await page.goto(`/vuelos?${SEARCH}`)

    await expect(page.getByText('1 vuelo', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: /Ver 2 tarifas/ }).click()
    await expect(page.getByText('Sin maleta de bodega')).toBeVisible()
    await expect(page.getByText(/Cambios con cargo de US\$\s45,00/)).toBeVisible()
    await page.getByRole('button', { name: /Elegir tarifa Classic/ }).click()

    await expect(page).toHaveURL(/\/checkout\?oferta=off_classic&visto=26000/)
    await expect(page.getByRole('timer')).toContainText(/\d\d:\d\d/)
    await expect(page.getByText('Cargo de servicio HamsterApp')).toBeVisible()
    await expect(page.getByText(/^\$\s1\.060\.000$/)).toBeVisible()
    await expect(page.getByText(/La aerolínea cobra US\$\s260,00/)).toBeVisible()
    // Vuelo nacional: no pide pasaporte.
    await expect(page.getByLabel('Número de pasaporte')).toHaveCount(0)

    await page.getByRole('button', { name: PAY_BUTTON }).click()
    await expect(page.getByText('Acepta las condiciones para continuar.')).toBeVisible()

    const fillPassenger = async (index: number, given: string, family: string, bornOn: string, gender: 'Femenino' | 'Masculino') => {
      const passenger = page.getByRole('group', { name: new RegExp(`Pasajero ${index}`) })
      await passenger.getByLabel('Nombres').fill(given)
      await passenger.getByLabel('Apellidos').fill(family)
      await passenger.getByLabel('Fecha de nacimiento').fill(bornOn)
      await passenger.getByText(gender).click()
    }
    await fillPassenger(1, 'María José', 'Pérez', '1990-05-14', 'Femenino')
    await fillPassenger(2, 'Tomás', 'Pérez', '2018-03-01', 'Masculino')
    await page.getByLabel('Correo').fill('maria@correo.co')
    await page.getByLabel('Celular').fill('300 123 4567')
    await page.getByRole('checkbox', { name: /Acepto las condiciones/ }).check()
    // TE-22 y HU-305: crea la orden, va a la página de pago (aquí, directo a la confirmación) y muestra el tiquete.
    let orderBody: { passengers: unknown[]; acceptedTerms: boolean } | null = null
    await page.route(/\/v1\/orders/, (route) => {
      if (route.request().method() === 'POST') orderBody = route.request().postDataJSON()
      return json(route, route.request().method() === 'POST' ? 201 : 200, {
        ...ORDER,
        status: route.request().method() === 'POST' ? 'awaiting_payment' : 'issued',
        bookingReference: route.request().method() === 'POST' ? null : 'XK7Q2B',
        checkoutUrl: route.request().method() === 'POST' ? `/pago/resultado?referencia=${ORDER.reference}&id=tx_prueba_1` : null,
      })
    })
    await page.getByRole('button', { name: PAY_BUTTON }).click()

    await expect(page).toHaveURL(/\/pago\/resultado\?referencia=HMS-PRUEBA23&id=tx_prueba_1/)
    await expect(page.getByRole('heading', { name: '¡Listo, tienes tiquete!' })).toBeVisible()
    await expect(page.getByText('XK7Q2B', { exact: true })).toBeVisible()
    expect(orderBody).toMatchObject({ acceptedTerms: true })
    expect(orderBody!.passengers).toHaveLength(2)
  })

  test('muestra el pago rechazado sin código de reserva', async ({ page }) => {
    await page.route(/\/v1\/orders/, (route) => json(route, 200, { ...ORDER, status: 'payment_failed', checkoutUrl: null, bookingReference: null }))
    await page.goto(`/pago/resultado?referencia=${ORDER.reference}&id=tx_prueba_2`)
    await expect(page.getByRole('heading', { name: 'El pago no se aprobó' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Buscar de nuevo' })).toBeVisible()
  })

  test('valida la edad del niño contra la fecha de viaje', async ({ page }) => {
    await mockApi(page, (route) => json(route, 200, detailFor(CLASSIC)))
    await page.goto(`/checkout?oferta=off_classic&visto=26000&busqueda=${encodeURIComponent(SEARCH)}`)
    const child = page.getByRole('group', { name: /Pasajero 2/ })
    await child.getByLabel('Fecha de nacimiento').fill('2010-01-01')
    await page.getByRole('button', { name: PAY_BUTTON }).click()
    await expect(child.getByText('Un niño debe tener entre 2 y 11 años el día del vuelo.')).toBeVisible()
  })

  test('avisa si el precio cambió y pide confirmarlo', async ({ page }) => {
    await mockApi(page, (route) => json(route, 200, detailFor(CLASSIC, 28_000)))
    await page.goto(`/checkout?oferta=off_classic&visto=26000&busqueda=${encodeURIComponent(SEARCH)}`)

    await expect(page.getByText('El precio subió')).toBeVisible()
    await expect(page.getByRole('button', { name: PAY_BUTTON })).toBeDisabled()
    await page.getByRole('button', { name: 'Continuar con el nuevo precio' }).click()
    await expect(page.getByRole('button', { name: PAY_BUTTON })).toBeEnabled()
  })

  test('explica cuando la tarifa ya no está disponible', async ({ page }) => {
    await mockApi(page, (route) => json(route, 410, { statusCode: 410, message: 'Esta oferta ya no está disponible.' }))
    await page.goto(`/checkout?oferta=off_classic&visto=26000&busqueda=${encodeURIComponent(SEARCH)}`)
    await expect(page.getByText('Esta tarifa ya no está disponible')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Volver a los resultados' }).last()).toHaveAttribute('href', `/vuelos?${SEARCH}`)
  })
})
