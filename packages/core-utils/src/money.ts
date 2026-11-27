import type { Money } from '@hamsterapp/core-types'

/** Decimales en pantalla por moneda; las que no aparecen usan 2. COP no usa decimales (TE-07). */
const DISPLAY_DECIMALS: Record<string, number> = { COP: 0, CLP: 0, JPY: 0 }

type AnyMoney = Pick<Money, 'amountMinor'> & { currency: string }

/** Formatea un precio para mostrar. El monto viene en unidades menores (centavos). */
export const formatMoney = ({ amountMinor, currency }: AnyMoney, locale = 'es-CO'): string => {
  const decimals = DISPLAY_DECIMALS[currency] ?? 2
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amountMinor / 100)
}
