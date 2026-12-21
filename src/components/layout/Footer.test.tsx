// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';
import seed from '@/data/prices/profeco-observations.json';

const { rows, sourceUrl, archiveSha256, member, memberSha256 } = seed;
const evidence = { rows, sourceUrl, archiveSha256, member, memberSha256, evidenceRun: seed.auditRun, status: {
  schemaVersion: 1, source: 'Profeco QQP', checkedAt: '2026-11-29T05:16:19.123Z',
  coverageEnd: '2026-10-31', mode: 'validated-cache', catalogChanged: false,
}};

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('Fechas del pie de página', () => {
  it('muestra fecha de verificación publicada junto con la consulta y cobertura', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-29T06:00:00Z'));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => evidence })));
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(await screen.findByText(/Última consulta automática verificada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Cobertura de Profeco: 31 de octubre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Última auditoría de fuente publicada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
  });

  it('advierte cobertura vencida sin renovar las fechas publicadas', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-21T18:00:00Z'));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => evidence })));
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(await screen.findByText(/Cobertura histórica de Profeco vencida \(51 días\)/)).toBeTruthy();
    expect(screen.getByText(/Última auditoría de fuente publicada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Última consulta automática verificada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
  });

  it('no inventa fecha si el archivo no existe o es inválido', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ ...evidence, status: { ...evidence.status, coverageEnd: '2027-02-30' }}) })));
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(await screen.findByText(/Última consulta automática verificada \(Profeco\): no disponible/)).toBeTruthy();
    expect(screen.getByText(/Última auditoría de fuente publicada \(Profeco\): no disponible/)).toBeTruthy();
  });
});
