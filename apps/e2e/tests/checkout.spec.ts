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

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) })

const mockApi = async (page: Page, offerDetail: (route: Route) => Promise<void>) => {
  await page.route('**/v1/flights/search', (route) =>
    json(route, 200, { offers: [BASIC, CLASSIC], meta: { providerId: 'duffel', cached: false, searchedAt: new Date().toISOString(), latencyMs: 80 } }),
  )
  await page.route('**/v1/offers/**', offerDetail)
}

const detailFor = (offer: typeof CLASSIC, totalAmountMinor = offer.totalAmountMinor) => ({
  offer: { ...offer, totalAmountMinor },
  pricing: { offerTotalMinor: totalAmountMinor, serviceFeeMinor: 1_500, totalMinor: totalAmountMinor + 1_500, currency: 'USD' },
  checkedAt: new Date().toISOString(),
})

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
    await expect(page.getByText(/^US\$\s275,00$/)).toBeVisible()
    // Vuelo nacional: no pide pasaporte.
    await expect(page.getByLabel('Número de pasaporte')).toHaveCount(0)

    await page.getByRole('button', { name: 'Continuar al pago' }).click()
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
    await page.getByRole('button', { name: 'Continuar al pago' }).click()

    await expect(page.getByText('Tus datos están listos')).toBeVisible()
  })

  test('valida la edad del niño contra la fecha de viaje', async ({ page }) => {
    await mockApi(page, (route) => json(route, 200, detailFor(CLASSIC)))
    await page.goto(`/checkout?oferta=off_classic&visto=26000&busqueda=${encodeURIComponent(SEARCH)}`)
    const child = page.getByRole('group', { name: /Pasajero 2/ })
    await child.getByLabel('Fecha de nacimiento').fill('2010-01-01')
    await page.getByRole('button', { name: 'Continuar al pago' }).click()
    await expect(child.getByText('Un niño debe tener entre 2 y 11 años el día del vuelo.')).toBeVisible()
  })

  test('avisa si el precio cambió y pide confirmarlo', async ({ page }) => {
    await mockApi(page, (route) => json(route, 200, detailFor(CLASSIC, 28_000)))
    await page.goto(`/checkout?oferta=off_classic&visto=26000&busqueda=${encodeURIComponent(SEARCH)}`)

    await expect(page.getByText('El precio subió')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continuar al pago' })).toBeDisabled()
    await page.getByRole('button', { name: 'Continuar con el nuevo precio' }).click()
    await expect(page.getByRole('button', { name: 'Continuar al pago' })).toBeEnabled()
  })

  test('explica cuando la tarifa ya no está disponible', async ({ page }) => {
    await mockApi(page, (route) => json(route, 410, { statusCode: 410, message: 'Esta oferta ya no está disponible.' }))
    await page.goto(`/checkout?oferta=off_classic&visto=26000&busqueda=${encodeURIComponent(SEARCH)}`)
    await expect(page.getByText('Esta tarifa ya no está disponible')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Volver a los resultados' }).last()).toHaveAttribute('href', `/vuelos?${SEARCH}`)
  })
})
