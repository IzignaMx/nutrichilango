// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';
import ProfecoObservations from '../ProfecoObservations';
import seed from '@/data/prices/profeco-observations.json';

const { rows, sourceUrl, archiveSha256, member, memberSha256 } = seed;
const evidence = { rows, sourceUrl, archiveSha256, member, memberSha256, evidenceRun: seed.auditRun, status: {
  schemaVersion: 1, source: 'Profeco QQP', checkedAt: '2026-11-29T05:16:19.123Z',
  coverageEnd: '2026-10-31', mode: 'validated-cache', catalogChanged: false,
}};

function renderPublication() {
  render(<QueryClientProvider client={new QueryClient()}>
    <MemoryRouter><ProfecoObservations /><Footer /></MemoryRouter>
  </QueryClientProvider>);
}

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('Fechas del pie de página', () => {
  it('muestra fecha de verificación publicada junto con la consulta y cobertura', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-29T06:00:00Z'));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => evidence })));
    renderPublication();
    expect(await screen.findByText(/Última consulta automática verificada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Cobertura de Profeco: 31 de octubre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Última auditoría de fuente publicada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
  });

  it.each([
    ['2026-12-14T23:59:59Z', 44],
    ['2026-12-15T00:00:00Z', 45],
    ['2026-12-28T22:45:05Z', 58],
  ] as const)('evalúa el corte en UTC sin renovar la fecha publicada en CDMX (%s)', async (now, age) => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse(now));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => evidence })));
    renderPublication();
    expect(await screen.findByText(/Publicación verificada de 20 registros/)).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.queryAllByText(/Fuente desactualizada/)).toHaveLength(age >= 45 ? 2 : 0);
    if (age >= 45) {
      expect(screen.getByRole('contentinfo').textContent).toContain(`Fuente desactualizada (${age} días). Precio actual no disponible`);
    }
    expect(screen.queryByText(/Error operativo/)).toBeNull();
    expect(screen.getByText(/Registro CSV 164344/)).toBeTruthy();
    expect(screen.getByText(/Última auditoría de fuente publicada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Última consulta automática verificada \(Profeco\): 28 de noviembre de 2026/)).toBeTruthy();
  });

  it.each([
    { ok: false },
    { ok: true, json: async () => ({ ...evidence, status: { ...evidence.status, coverageEnd: '2027-02-30' } }) },
  ])('distingue un error operativo y conserva el respaldo sin atribuirle fechas', async response => {
    vi.stubGlobal('fetch', vi.fn(async () => response));
    renderPublication();
    expect(await screen.findAllByText(/Error operativo/)).toHaveLength(2);
    expect(screen.queryByText(/Fuente desactualizada/)).toBeNull();
    expect(screen.getByText(/Selección histórica inicial de 20 registros/)).toBeTruthy();
    expect(screen.getByText(/Registro CSV 164344/)).toBeTruthy();
    expect(await screen.findByText(/Última consulta automática verificada \(Profeco\): no disponible/)).toBeTruthy();
    expect(screen.getByText(/Última auditoría de fuente publicada \(Profeco\): no disponible/)).toBeTruthy();
  });
});
