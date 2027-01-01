import { useQuery } from '@tanstack/react-query';
import { useRefreshAt } from '@/hooks/useRefreshAt';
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

// La auditoría de metadatos cuenta días civiles UTC a partir de coverageEnd.
const DAY_MS = 86400000;
const COVERAGE_REVIEW_DAYS = 45;

export function useProfecoPublication() {
  const { data: publication, isError } = useQuery({
    queryKey: ['profeco-published'],
    networkMode: 'always',
    refetchOnWindowFocus: false,
    retry: false,
    retryOnMount: false,
    staleTime: Infinity,
    queryFn: async () => {
      const response = await fetch('/profeco-published.json', { cache: 'no-store', signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error('Publicación de Profeco inaccesible');
      const parsed = parseProfecoPublication(await response.json());
      if (!parsed) throw new Error('Publicación de Profeco inválida');
      return parsed;
    },
  });

  const today = Math.floor(Date.now() / DAY_MS);
  useRefreshAt(publication ? (today + 1) * DAY_MS : Infinity);
  const age = publication ? today - Date.parse(publication.status.coverageEnd) / DAY_MS : null;
  const notice = isError
    ? 'Error operativo al consultar o validar la publicación de Profeco. Precio actual no disponible.'
    : age !== null && age >= COVERAGE_REVIEW_DAYS
      ? `Fuente desactualizada (${age} días). Precio actual no disponible. Solo se muestran referencias históricas de Profeco.`
      : null;
  return { publication, notice };
}
