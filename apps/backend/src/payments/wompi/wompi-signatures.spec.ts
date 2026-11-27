import { describe, expect, it } from 'vitest';
import { checksumMatches, eventChecksum, integritySignature } from './wompi-signatures.js';

// Ejemplos de la documentación de Wompi (secretos de ejemplo públicos, no son llaves de HamsterApp).
describe('firmas de Wompi', () => {
  it('calcula la firma de integridad del ejemplo oficial', () => {
    expect(
      integritySignature({
        reference: 'sk8-438k4-xmxm392-sn2m',
        amountInCents: 2490000,
        currency: 'COP',
        integritySecret: 'prod_integrity_Z5mMke9x0k8gpErbDqwrJXMqsI6SFli6',
      }),
    ).toBe('37c8407747e595535433ef8f6a811d853cd943046624a0ec04662b17bbf33bf5');
  });

  // La documentación muestra el checksum 3476DDA5…, pero su propia cadena de ejemplo
  // ('1234-1610641025-49201APPROVED44900001530291411prod_events_…') produce 5A18EC5E…: se prueba contra
  // el SHA256 de esa cadena, calculado aparte. Verificar con un evento real del sandbox (ver sprint-5.md).
  it('sigue los pasos del ejemplo oficial del checksum de eventos', () => {
    const event = {
      data: { transaction: { id: '1234-1610641025-49201', status: 'APPROVED', amount_in_cents: 4490000 } },
      signature: { properties: ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'] },
      timestamp: 1530291411,
    };
    const checksum = eventChecksum(event, 'prod_events_OcHnIzeBl5socpwByQ4hA52Em3USQ93Z');
    expect(checksumMatches(checksum, '5A18EC5E8FDB7DF463E9F94774CBA8F583BA21BD04A09CEFF2EA68A4BC0AEFBE')).toBe(true);
  });

  it('rechaza un checksum alterado o de otro largo', () => {
    expect(checksumMatches('abc1', 'ABC2')).toBe(false);
    expect(checksumMatches('abc', 'abcd')).toBe(false);
  });
});
