import { describe, expect, it } from 'vitest';
import { quoteInCop, readCopQuoteConfig, UnsupportedCurrencyError } from './cop-quote.js';

const config = { ratesToCop: { USD: 4100 }, marginPercent: 3, serviceFeeCop: 30_000 };

describe('quoteInCop', () => {
  it('convierte USD con margen y redondea hacia arriba al peso', () => {
    // 189,40 USD × 4100 × 1,03 = 799.836,20 → 799.837 pesos
    const quote = quoteInCop({ amountMinor: 18940, currency: 'USD' }, config);
    expect(quote.airfareMinor).toBe(79_983_700);
    expect(quote.serviceFeeMinor).toBe(3_000_000);
    expect(quote.totalMinor).toBe(82_983_700);
    expect(quote).toMatchObject({ fxRate: 4100, fxMarginPercent: 3, currency: 'COP' });
  });

  it('no aplica tasa ni margen a una oferta en pesos', () => {
    const quote = quoteInCop({ amountMinor: 35_000_050, currency: 'COP' }, config);
    expect(quote).toMatchObject({ fxRate: 1, fxMarginPercent: 0, airfareMinor: 35_000_100 });
  });

  it('rechaza monedas sin tasa', () => {
    expect(() => quoteInCop({ amountMinor: 100, currency: 'GBP' }, config)).toThrow(UnsupportedCurrencyError);
  });
});

describe('readCopQuoteConfig', () => {
  it('lee tasas, margen y cargo, e ignora valores inválidos', () => {
    const env: Record<string, string> = { FX_RATES_TO_COP: 'usd:4000, EUR:x', FX_MARGIN_PERCENT: '-1', SERVICE_FEE_COP: '25000' };
    expect(readCopQuoteConfig((key) => env[key])).toEqual({ ratesToCop: { USD: 4000 }, marginPercent: 3, serviceFeeCop: 25_000 });
  });
});
