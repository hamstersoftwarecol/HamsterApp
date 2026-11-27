import { expect, test, type Page, type Route } from '@playwright/test'

const RESULTS_URL = '/vuelos?desde=CLO&hacia=CTG&salida=2027-01-08&adultos=1'

const segment = (origin: string, destination: string, departureAt: string, arrivalAt: string, carrier: string, name: string) => ({
  marketingCarrier: carrier,
  marketingCarrierName: name,
  operatingCarrierName: name,
  flightNumber: '123',
  origin,
  destination,
  departureAt,
  arrivalAt,
  durationMinutes: null,
  aircraftName: 'Airbus A320',
})

const offer = (id: string, price: number, carrier: string, name: string, segments: ReturnType<typeof segment>[]) => ({
  id,
  providerId: 'duffel',
  ownerAirline: carrier,
  ownerAirlineName: name,
  ownerLogoUrl: null,
  totalAmountMinor: price,
  currency: 'USD',
  passengerCount: 1,
  passengers: [{ id: 'pas_1', type: 'adult' as const }],
  conditions: { refundBeforeDeparture: null, changeBeforeDeparture: null },
  expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
  priceObservedAt: new Date().toISOString(),
  itineraries: [{ durationMinutes: null, fareBrandName: null, baggage: { carryOn: null, checked: null }, segments }],
})

const OFFERS = [
  offer('directo-caro', 30_000, 'AV', 'Avianca', [segment('CLO', 'CTG', '2027-01-08T07:15:00', '2027-01-08T08:45:00', 'AV', 'Avianca')]),
  offer('escala-barato', 10_000, 'P5', 'Wingo', [
    segment('CLO', 'BOG', '2027-01-08T05:40:00', '2027-01-08T06:40:00', 'P5', 'Wingo'),
    segment('BOG', 'CTG', '2027-01-08T11:40:00', '2027-01-08T13:10:00', 'P5', 'Wingo'),
  ]),
  offer('directo-medio', 14_000, 'LA', 'LATAM Airlines', [segment('CLO', 'CTG', '2027-01-08T09:50:00', '2027-01-08T11:30:00', 'LA', 'LATAM Airlines')]),
]

const respondWith = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) })

const success = (offers: unknown[], providerId = 'duffel') => ({
  offers,
  meta: { providerId, cached: false, searchedAt: new Date().toISOString(), latencyMs: 120 },
})

const mockSearch = (page: Page, handler: (route: Route) => Promise<void>) => page.route('**/v1/flights/search', handler)

const cardPrices = (page: Page) => page.getByRole('article').filter({ visible: true }).locator('p.text-2xl').allInnerTexts()

test.describe('Resultados de vuelos (HU-020 a HU-024, HU-028, HU-032)', () => {
  test('lista, ordena, filtra y muestra el detalle', async ({ page }) => {
    await mockSearch(page, (route) => respondWith(route, 200, success(OFFERS)))
    await page.goto(RESULTS_URL)

    await expect(page.getByText('3 vuelos')).toBeVisible()
    await expect(page.getByText('Modo demostración')).toHaveCount(0)

    await page.getByRole('radio', { name: /Más barato/ }).click()
    expect((await cardPrices(page)).map((text) => text.replace(/\s/g, ' '))).toEqual(['US$ 100,00', 'US$ 140,00', 'US$ 300,00'])

    await page.getByRole('radio', { name: /Más rápido/ }).click()
    expect((await cardPrices(page)).map((text) => text.replace(/\s/g, ' '))[0]).toBe('US$ 300,00')

    const filters = page.getByRole('complementary', { name: 'Filtros' })
    const filtersRoot = (await filters.isVisible()) ? filters : page
    if (!(await filters.isVisible())) await page.getByRole('button', { name: /^Filtros/ }).click()
    await filtersRoot.getByRole('checkbox', { name: /Directo/ }).first().check()
    await expect(page.getByText('2 de 3 vuelos')).toBeVisible()

    await filtersRoot.getByRole('checkbox', { name: /Directo/ }).first().uncheck()
    await filtersRoot.getByRole('checkbox', { name: /1 escala/ }).first().check()
    await page.getByRole('button', { name: /Ver 1 tarifa y detalle/ }).first().click()
    await expect(page.getByText(/Escala de 5 h en Bogotá/)).toBeVisible()
    await expect(page.getByText('Escala larga')).toBeVisible()
  })

  test('explica el error y permite reintentar', async ({ page }) => {
    let calls = 0
    await mockSearch(page, (route) => {
      calls += 1
      return calls === 1
        ? respondWith(route, 503, { statusCode: 503, message: 'El proveedor de vuelos tiene fallas. Intenta de nuevo en unos segundos.' })
        : respondWith(route, 200, success(OFFERS))
    })
    await page.goto(RESULTS_URL)

    await expect(page.getByText('No pudimos traer los vuelos')).toBeVisible()
    await expect(page.getByText('El proveedor de vuelos tiene fallas.', { exact: false })).toBeVisible()
    await page.getByRole('button', { name: 'Intentar de nuevo' }).click()
    await expect(page.getByText('3 vuelos')).toBeVisible()
  })

  test('sin resultados sugiere cambiar la búsqueda', async ({ page }) => {
    await mockSearch(page, (route) => respondWith(route, 200, success([])))
    await page.goto(RESULTS_URL)
    await expect(page.getByText('No encontramos vuelos para esta búsqueda')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Cambiar la búsqueda' })).toBeVisible()
  })

  test('avisa cuando los datos son de demostración', async ({ page }) => {
    await mockSearch(page, (route) => respondWith(route, 200, success(OFFERS, 'demo')))
    await page.goto(RESULTS_URL)
    await expect(page.getByText('Modo demostración')).toBeVisible()
    await expect(page.getByText(/no son precios reales/)).toBeVisible()
  })
})
