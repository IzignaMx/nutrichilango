// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';

const evidence = {
  schemaVersion: 1, source: 'Profeco QQP', checkedAt: '2026-11-29T05:16:19.123Z',
  coverageEnd: '2026-10-31', mode: 'validated-cache', catalogChanged: false,
};

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('Fechas del pie de página', () => {
  it('muestra consulta, cobertura y observación publicada como datos distintos', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-29T06:00:00Z'));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => evidence })));
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(await screen.findByText(/Última consulta automática verificada: 28 de noviembre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Cobertura de Profeco: 31 de octubre de 2026/)).toBeTruthy();
    expect(screen.getByText(/Última observación de precios publicada: 18 de octubre de 2026/)).toBeTruthy();
  });

  it('no inventa fecha si el archivo no existe o es inválido', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ ...evidence, coverageEnd: '2027-02-30' }) })));
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(await screen.findByText(/Última consulta automática verificada: no disponible/)).toBeTruthy();
    expect(screen.getByText(/Última observación de precios publicada: 18 de octubre de 2026/)).toBeTruthy();
  });
});
