import { expect, it, vi } from 'vitest';
import { parseProfecoPublication } from './profeco-publication';
import seed from './prices/profeco-observations.json';

it('requires the complete verified snapshot, not a status alone', () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-29T06:00:00Z'));
  try {
    const { rows, sourceUrl, archiveSha256, member, memberSha256, auditRun } = seed;
    const status = { schemaVersion: 1, source: 'Profeco QQP', checkedAt: '2026-11-29T05:16:19.123Z',
      coverageEnd: '2026-10-31', mode: 'live', catalogChanged: false };
    const snapshot = { rows, sourceUrl, archiveSha256, member, memberSha256, evidenceRun: auditRun, status };
    expect(parseProfecoPublication(snapshot)).not.toBeNull();
    expect(parseProfecoPublication(status)).toBeNull();
    expect(parseProfecoPublication({ ...snapshot, rows: [...rows, rows[0]] })).toBeNull();
    expect(parseProfecoPublication({ ...snapshot, rows: rows.slice(0, 5) })).toBeNull();
    expect(parseProfecoPublication({ ...snapshot, rows: [{ ...rows[0], price: -1 }, ...rows.slice(1)] })).toBeNull();
  } finally { now.mockRestore(); }
});
