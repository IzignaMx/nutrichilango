import { describe, expect, it } from 'vitest';
import { parsePriceAuditStatus } from './price-audit-status';

const now = Date.parse('2026-11-29T06:00:00Z');
const valid = { schemaVersion: 1, source: 'Profeco QQP', checkedAt: '2026-11-29T05:16:19.123Z',
  coverageEnd: '2026-10-31', mode: 'validated-cache', catalogChanged: false };

describe('estado público del auditor', () => {
  it('acepta sólo el estado de consulta y conserva la fecha cubierta', () => {
    expect(parsePriceAuditStatus(valid, now)).toEqual(valid);
  });
  it('rechaza fechas futuras, calendarios inválidos, campos inesperados y estados que impliquen publicación', () => {
    for (const changes of [
      { checkedAt: '2026-11-30T00:00:00.000Z' }, { coverageEnd: '2026-02-30' },
      { coverageEnd: '2026-11-30' }, { catalogChanged: true }, { unexpected: 'data' },
      { checkedAt: '2026-11-29T05:16:19+00:00' }, { mode: 'unavailable' },
    ]) expect(parsePriceAuditStatus({ ...valid, ...changes }, now)).toBeNull();
    expect(parsePriceAuditStatus(null, now)).toBeNull();
  });
});
