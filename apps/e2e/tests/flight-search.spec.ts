import { expect, test, type Page } from '@playwright/test'

/** Fecha local a N días de hoy, en el formato de los inputs de fecha (AAAA-MM-DD). */
const daysFromToday = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const choosePlace = async (page: Page, label: 'Desde' | 'Hacia', query: string, option: RegExp) => {
  await page.getByRole('combobox', { name: label }).fill(query)
  await page.getByRole('option', { name: option }).first().click()
}

test.describe('Buscador de vuelos (HU-001, HU-002, HU-004, HU-006, HU-009, HU-011)', () => {
  test('arma una búsqueda de ida y vuelta y llega a resultados', async ({ page }) => {
    const departure = daysFromToday(30)
    const returnDate = daysFromToday(35)
    await page.goto('/')

    await choosePlace(page, 'Desde', 'medelin', /Medellín.*José María Córdova/)
    await choosePlace(page, 'Hacia', 'cartagena', /Cartagena/)
    await page.getByLabel('Salida').fill(departure)
    await page.getByLabel('Regreso').fill(returnDate)
    await page.getByRole('button', { name: /pasajero/ }).click()
    await page.getByRole('button', { name: 'Agregar adultos' }).click()
    await page.getByRole('button', { name: 'Listo' }).click()
    await page.getByRole('button', { name: 'Buscar vuelos' }).click()

    await expect(page).toHaveURL(new RegExp(`/vuelos\\?desde=MDE&hacia=CTG&salida=${departure}&regreso=${returnDate}&adultos=2`))
    await expect(page.getByRole('heading', { name: 'Medellín (MDE) → Cartagena (CTG)' })).toBeVisible()
    // Next 16 conserva oculta la página anterior (para volver al instante): se filtra por lo visible.
    await expect(page.getByText(/2 pasajeros, Económica/).filter({ visible: true })).toHaveCount(1)
  })

  test('muestra los errores junto a cada campo', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Buscar vuelos' }).click()

    await expect(page.getByText('Elige desde dónde sales.')).toBeVisible()
    await expect(page.getByText('Elige a dónde vas.')).toBeVisible()
    await expect(page.getByText('Elige la fecha de salida.')).toBeVisible()
    await expect(page).toHaveURL(/\/$/)
  })

  test('solo ida oculta el regreso e intercambiar invierte origen y destino', async ({ page }) => {
    await page.goto('/')
    await page.getByText('Solo ida').click()
    await expect(page.getByLabel('Regreso')).toHaveCount(0)

    await choosePlace(page, 'Desde', 'BOG', /Bogotá/)
    await choosePlace(page, 'Hacia', 'nueva york', /Todos los aeropuertos/)
    await page.getByRole('button', { name: 'Intercambiar origen y destino' }).click()

    await expect(page.getByRole('combobox', { name: 'Desde' })).toHaveValue('Nueva York · Todos los aeropuertos')
    await expect(page.getByRole('combobox', { name: 'Hacia' })).toHaveValue('Bogotá (BOG)')
  })

  test('guarda la búsqueda en recientes y la repite con un clic', async ({ page }) => {
    const departure = daysFromToday(20)
    await page.goto('/')
    await page.getByText('Solo ida').click()
    await choosePlace(page, 'Desde', 'cali', /Cali/)
    await choosePlace(page, 'Hacia', 'san andres', /San Andrés/)
    await page.getByLabel('Salida').fill(departure)
    await page.getByRole('button', { name: 'Buscar vuelos' }).click()
    await expect(page).toHaveURL(/\/vuelos\?desde=CLO&hacia=ADZ/)

    await page.goto('/')
    await page.getByRole('button', { name: /Cali \(CLO\) → San Andrés \(ADZ\)/ }).click()
    await expect(page.getByRole('combobox', { name: 'Desde' })).toHaveValue('Cali (CLO)')
    await expect(page.getByLabel('Salida')).toHaveValue(departure)
  })

  test('un enlace de resultados inválido explica qué pasó', async ({ page }) => {
    await page.goto('/vuelos?desde=XX&hacia=CTG')
    await expect(page.getByRole('heading', { name: 'No pudimos leer esta búsqueda' })).toBeVisible()
  })
})

test.describe('Aeropuerto más cercano (HU-003)', () => {
  test.use({ geolocation: { latitude: 4.61, longitude: -74.08 }, permissions: ['geolocation'] })

  test('con el permiso ya concedido, precarga el origen al abrir', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('combobox', { name: 'Desde' })).toHaveValue('Bogotá (BOG)')
  })
})
