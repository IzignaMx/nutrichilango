// @vitest-environment jsdom
import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Index from './Index';
import { useNutriStore } from '@/store/useNutriStore';

describe('Portada de NutriChilango', () => {
  it('cuenta los pares visibles y no las tiendas, incluso al filtrar por tipo', () => {
    act(() => useNutriStore.getState().resetFilters());
    render(<MemoryRouter><Index /></MemoryRouter>);
    const table = () => screen.getByRole('region', { name: 'Tabla de comparaciones de productos' });
    const count = () => within(table()).getAllByRole('heading').filter(h => h.textContent?.includes(' vs ')).length;
    expect(count()).toBeGreaterThan(0);
    expect(screen.getByText(new RegExp('^' + count() + ' comparaciones precios de referencia sin atribuir ahorros ni resultados de salud a usuarios', () => {
    const { container } = render(<MemoryRouter><Index /></MemoryRouter>);

    expect(screen.getByRole('heading', { level: 1, name: 'Compara precios y alimentos de origen vegetal' })).toBeTruthy();
    expect(screen.getByText(/no son cotizaciones vigentes/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cómo se hacen las comparaciones' }).getAttribute('href')).toBe('/how-it-works');
    expect(container.textContent).not.toMatch(/3X más beneficios|40%|\$2,500|5,000 familias|Resultados reales de personas reales/i);
  });
});
))).toBeTruthy();
    act(() => useNutriStore.getState().setComparisonFilter('commercial-vs-commercial'));
    expect(count()).toBeGreaterThan(0);
    expect(screen.getByText(new RegExp('^' + count() + ' comparaciones precios de referencia sin atribuir ahorros ni resultados de salud a usuarios', () => {
    const { container } = render(<MemoryRouter><Index /></MemoryRouter>);

    expect(screen.getByRole('heading', { level: 1, name: 'Compara precios y alimentos de origen vegetal' })).toBeTruthy();
    expect(screen.getByText(/no son cotizaciones vigentes/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cómo se hacen las comparaciones' }).getAttribute('href')).toBe('/how-it-works');
    expect(container.textContent).not.toMatch(/3X más beneficios|40%|\$2,500|5,000 familias|Resultados reales de personas reales/i);
  });
});
))).toBeTruthy();
    act(() => useNutriStore.getState().setSearchQuery('producto inexistente xyz'));
    expect(screen.getByText('0 comparaciones')).toBeTruthy();
    act(() => useNutriStore.getState().resetFilters());
  });
  it('presenta precios de referencia sin atribuir ahorros ni resultados de salud a usuarios', () => {
    const { container } = render(<MemoryRouter><Index /></MemoryRouter>);

    expect(screen.getByRole('heading', { level: 1, name: 'Compara precios y alimentos de origen vegetal' })).toBeTruthy();
    expect(screen.getByText(/no son cotizaciones vigentes/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cómo se hacen las comparaciones' }).getAttribute('href')).toBe('/how-it-works');
    expect(container.textContent).not.toMatch(/3X más beneficios|40%|\$2,500|5,000 familias|Resultados reales de personas reales/i);
  });
});
