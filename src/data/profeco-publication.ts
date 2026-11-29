import { useEffect, useState } from 'react';
import { parsePriceAuditStatus, type PriceAuditStatus } from './price-audit-status';
import seed from './prices/profeco-observations.json';

type Row = typeof seed.rows[number];
export interface ProfecoPublication {
  status: PriceAuditStatus;
  sourceUrl: string;
  archiveSha256: string;
  member: string;
  memberSha256: string;
  rows: Row[];
  evidenceRun: number;
}
const identities = new Map(seed.rows.map(row => [row.identity, row]));
export function parseProfecoPublication(value: unknown): ProfecoPublication | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const status = parsePriceAuditStatus(data.status);
  if (!status || Object.keys(data).length !== 7 || !Number.isSafeInteger(data.evidenceRun) || Number(data.evidenceRun) <= 0 || !Array.isArray(data.rows) || data.rows.length < 1 || data.rows.length > 32768) return null;
  const [year, month, day] = status.coverageEnd.split('-');
  const half = Number(day) <= 15 ? 1 : 2;
  const start = `${year}-${month}-${half === 1 ? '01' : '16'}`;
  if (data.sourceUrl !== `https://datos.profeco.gob.mx/docs/qqp/${year}.rar` ||
      data.member !== `${year}/${month}-${year}_Q${half}.csv` ||
      ![data.archiveSha256, data.memberSha256].every(v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v))) return null;
  const keys = new Set<string>(), records = new Set<number>(), mapped = new Set<string>();
  for (const row of data.rows) {
    if (!row || typeof row !== 'object' || Object.keys(row).length !== 14) return null;
    const known = identities.get(row.identity);
    if (!known || ['product','brand','presentation','amount','unit'].some(key => row[key] !== known[key as keyof Row])) return null;
    if (!['store','chain','address','borough','state'].every(key => typeof row[key] === 'string' && row[key].trim().length > 0 && row[key].length <= 512) ||
        !['CIUDAD DE MEXICO','DISTRITO FEDERAL'].includes(row.state.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase())) return null;
    if (!Number.isSafeInteger(row.recordNumber) || row.recordNumber < 2 || row.recordNumber > 1500001 ||
        !Number.isFinite(row.price) || row.price <= 0 || row.price >= 1e9 || Math.abs(row.price * 100 - Math.round(row.price * 100)) > 0.0001 ||
        typeof row.observedDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.observedDate) ||
        row.observedDate < start || row.observedDate > status.coverageEnd) return null;
    const observed = new Date(row.observedDate + 'T00:00:00Z');
    if (!Number.isFinite(observed.getTime()) || observed.toISOString().slice(0,10) !== row.observedDate) return null;
    const key = JSON.stringify([row.identity,row.chain,row.store,row.address,row.borough,row.state,row.observedDate]);
    if (records.has(row.recordNumber) || keys.has(key)) return null;
    records.add(row.recordNumber); keys.add(key); mapped.add(row.identity);
  }
  if (mapped.size !== identities.size) return null;
  return data as unknown as ProfecoPublication;
}
export function useProfecoPublication() {
  const [publication, setPublication] = useState<ProfecoPublication | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    void (async () => {
      try {
        const response = await fetch('/profeco-published.json', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) return;
        const parsed = parseProfecoPublication(await response.json());
        if (!controller.signal.aborted) setPublication(parsed);
      } catch {
        // Preserve static historical references when no verified publication is available.
      } finally { window.clearTimeout(timeout); }
    })();
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, []);
  return publication;
}
