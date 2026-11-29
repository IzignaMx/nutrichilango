export interface PriceAuditStatus {
  schemaVersion: 1;
  source: 'Profeco QQP';
  checkedAt: string;
  coverageEnd: string;
  mode: 'live' | 'validated-cache';
  catalogChanged: false;
}

const keys = ['schemaVersion', 'source', 'checkedAt', 'coverageEnd', 'mode', 'catalogChanged'];

export function parsePriceAuditStatus(value: unknown, now = Date.now()): PriceAuditStatus | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (Object.keys(data).length !== keys.length || keys.some(key => !Object.prototype.hasOwnProperty.call(data, key)) ||
      data.schemaVersion !== 1 || data.source !== 'Profeco QQP' || data.catalogChanged !== false ||
      (data.mode !== 'live' && data.mode !== 'validated-cache') ||
      typeof data.checkedAt !== 'string' || typeof data.coverageEnd !== 'string') return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(data.checkedAt) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(data.coverageEnd)) return null;
  const time = new Date(data.checkedAt);
  const coverage = new Date(data.coverageEnd + 'T00:00:00.000Z');
  if (!Number.isFinite(time.getTime()) || !Number.isFinite(coverage.getTime()) ||
      time.toISOString() !== data.checkedAt || coverage.toISOString().slice(0, 10) !== data.coverageEnd ||
      time.getTime() > now || data.coverageEnd > data.checkedAt.slice(0, 10)) return null;
  return data as unknown as PriceAuditStatus;
}
