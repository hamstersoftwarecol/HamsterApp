import type { CurrencyCode, Money } from '@hamsterapp/core-types'

const MINOR_UNITS: Record<CurrencyCode, number> = { COP: 100, USD: 100, MXN: 100 }
const DISPLAY_DECIMALS: Record<CurrencyCode, number> = { COP: 0, USD: 2, MXN: 2 }

/** Formatea un precio para mostrar: COP sin decimales y con separador de miles (TE-07). */
export const formatMoney = ({ amountMinor, currency }: Money, locale = 'es-CO'): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: DISPLAY_DECIMALS[currency],
    maximumFractionDigits: DISPLAY_DECIMALS[currency],
  }).format(amountMinor / MINOR_UNITS[currency])
