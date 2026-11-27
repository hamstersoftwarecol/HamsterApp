/** Cotización en pesos (TE-25). Wompi solo cobra en COP; la aerolínea cobra en su moneda. */
export type CopQuoteConfig = {
  /** Pesos por unidad de cada moneda, p. ej. { USD: 4100 }. */
  ratesToCop: Record<string, number>;
  /** Margen sobre la tasa para cubrir la variación cambiaria hasta liquidar con el proveedor. */
  marginPercent: number;
  /** Cargo de servicio de HamsterApp en pesos enteros. */
  serviceFeeCop: number;
};

export type CopQuote = {
  offerTotalMinor: number;
  offerCurrency: string;
  fxRate: number;
  fxMarginPercent: number;
  /** Montos en centavos de peso, siempre en pesos enteros (múltiplos de 100). */
  airfareMinor: number;
  serviceFeeMinor: number;
  totalMinor: number;
  currency: 'COP';
};

export class UnsupportedCurrencyError extends Error {
  constructor(currency: string) {
    super(`No hay tasa configurada para ${currency}.`);
    this.name = 'UnsupportedCurrencyError';
  }
}

const roundUpToWholePeso = (copCents: number) => Math.ceil(copCents / 100) * 100;

export const quoteInCop = (
  { amountMinor, currency }: { amountMinor: number; currency: string },
  { ratesToCop, marginPercent, serviceFeeCop }: CopQuoteConfig,
): CopQuote => {
  const isCop = currency === 'COP';
  const rate = isCop ? 1 : ratesToCop[currency];
  if (!rate) throw new UnsupportedCurrencyError(currency);
  const margin = isCop ? 0 : marginPercent;
  // Ambas monedas en centavos: centavos de peso = centavos de origen × tasa × (1 + margen). Se redondea antes del techo para no cobrar un peso de más por ruido de coma flotante.
  const airfareMinor = roundUpToWholePeso(Math.round(amountMinor * rate * (100 + margin)) / 100);
  const serviceFeeMinor = Math.round(serviceFeeCop) * 100;
  return {
    offerTotalMinor: amountMinor,
    offerCurrency: currency,
    fxRate: rate,
    fxMarginPercent: margin,
    airfareMinor,
    serviceFeeMinor,
    totalMinor: airfareMinor + serviceFeeMinor,
    currency: 'COP',
  };
};

/** Lee FX_RATES_TO_COP ("USD:4100,EUR:4450"), FX_MARGIN_PERCENT y SERVICE_FEE_COP. */
export const readCopQuoteConfig = (get: (key: string) => string | undefined): CopQuoteConfig => {
  const ratesToCop = Object.fromEntries(
    (get('FX_RATES_TO_COP') ?? 'USD:4100,EUR:4450')
      .split(',')
      .map((pair) => pair.split(':').map((part) => part.trim()))
      .filter(([code, value]) => code && Number(value) > 0)
      .map(([code, value]) => [code!.toUpperCase(), Number(value)]),
  );
  const nonNegative = (value: string | undefined, fallback: number) => {
    const parsed = Number(value ?? fallback);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  };
  return {
    ratesToCop,
    marginPercent: nonNegative(get('FX_MARGIN_PERCENT'), 3),
    serviceFeeCop: nonNegative(get('SERVICE_FEE_COP'), 0),
  };
};
