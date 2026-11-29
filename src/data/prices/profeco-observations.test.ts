import { describe, expect, it } from 'vitest';
import data from './profeco-observations.json';

describe('observaciones históricas revisadas', () => {
  it('preserva las veinte observaciones exactas de cuatro identidades y su procedencia', () => {
    expect(data.rows).toHaveLength(20);
    expect(new Set(data.rows.map(row => row.recordNumber)).size).toBe(20);
    expect(new Set(data.rows.map(row => JSON.stringify([row.identity, row.chain, row.store, row.address, row.state, row.borough, row.observedDate]))).size).toBe(20);
    expect(data.archiveSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(data.memberSha256).toMatch(/^[a-f0-9]{64}$/);
    for (const row of data.rows) {
      expect(row.state).toBe('Ciudad de México');
      expect(row.observedDate).toMatch(/^2026-10-(28|29|30)$/);
      expect(row.price).toBeGreaterThan(0);
      expect(row.amount).toBeGreaterThan(0);
      expect(row.address).not.toBe('');
    }
    expect(data.rows.filter(row => row.identity === 'soya-texturizada-granel-1kg' && row.price === 24)).toHaveLength(2);
    expect(data.rows.filter(row => row.identity === 'cj-vinegar-1l')).toHaveLength(5);
    expect(data.rows.filter(row => row.identity === 'garbanzo-verde-valle-500g')).toHaveLength(5);
    expect(data.rows.filter(row => row.identity === 'frijol-pinto-verde-valle-900g')).toHaveLength(5);
  });
});
