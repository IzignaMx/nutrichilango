// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Index from './Index';
import { useNutriStore } from '@/store/useNutriStore';

describe('Portada de NutriChilango', () => {
  afterEach(() => {
    cleanup();
    act(() => useNutriStore.getState().resetFilters());
  });
  it('cuenta los pares visibles y no las tiendas, incluso al filtrar por tipo', () => {
    act(() => useNutriStore.getState().resetFilters());
    const { container } = render(<MemoryRouter><Index /></MemoryRouter>);
    const search = within(container.querySelector<HTMLElement>('#search')!);
    // Avoid repeatedly computing accessible names for every nested element in JSDOM.
    // The browser smoke test independently verifies visible headings and the real selector.
    const count = () => [...container.querySelectorAll('[aria-label="Tabla de comparaciones de productos"] h3')]
      .filter(h => h.textContent?.includes(' vs ')).length;
    expect(count()).toBe(0);
    expect(screen.getByText(/No hay comparaciones vigentes para estos filtros/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Referencias históricas y recetas' }));
    const all = count();
    expect(all).toBeGreaterThan(0);
    expect(search.getByText(all + ' comparaciones', { exact: true })).toBeTruthy();
    act(() => useNutriStore.getState().setComparisonFilter('commercial-vs-commercial'));
    const filtered = count();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThan(all);
    expect(search.getByText(filtered + ' comparaciones', { exact: true })).toBeTruthy();
    act(() => useNutriStore.getState().setSearchQuery('producto inexistente xyz'));
    expect(count()).toBe(0);
    expect(search.getByText('0 comparaciones', { exact: true })).toBeTruthy();
  });
  it('presenta precios de referencia sin atribuir ahorros ni resultados de salud a usuarios', () => {
    const { container } = render(<MemoryRouter><Index /></MemoryRouter>);

    expect(screen.getByRole('heading', { level: 1, name: 'Compara precios y alimentos de origen vegetal' })).toBeTruthy();
    expect(screen.getByText(/no son cotizaciones vigentes/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cómo se hacen las comparaciones' }).getAttribute('href')).toBe('/how-it-works');
    expect(container.textContent).not.toMatch(/3X más beneficios|40%|\$2,500|5,000 familias|Resultados reales de personas reales/i);
  });
});
