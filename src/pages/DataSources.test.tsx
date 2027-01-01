// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import DataSources from './DataSources';
afterEach(cleanup);

function renderSources() {
  render(<QueryClientProvider client={new QueryClient()}><DataSources /></QueryClientProvider>);
}

it('distingue las fuentes de referencia de una actualización de precios activa', () => {
  renderSources();
  const prices = screen.getByRole('region', { name: 'Fuentes de Precios' });
  expect(prices.textContent).toMatch(/actualización automática de precios del catálogo comparativo está en pausa/i);
  expect(prices.textContent).toMatch(/ni garantizamos una frecuencia de actualización/i);
  expect(prices.textContent).not.toMatch(/actualización (diaria|semanal)/i);
  expect(prices.textContent).toContain('Chedraui');
});

it('permite abrir fuentes oficiales y distingue referencias de verificación individual', () => {
  renderSources();
  expect(screen.getByRole('link', { name: 'Profeco QQP' }).getAttribute('href')).toBe('https://datos.profeco.gob.mx/index.php');
  expect(screen.getByRole('link', { name: 'USDA FoodData Central' }).getAttribute('href')).toBe('https://fdc.nal.usda.gov/');
  expect(screen.getByText(/esa trazabilidad está pendiente/i)).toBeTruthy();
  expect(screen.queryByText(/recetas validadas por la comunidad/i)).toBeNull();
});

it('muestra registros históricos separados del catálogo sin afirmar ofertas vigentes', () => {
  renderSources();
  const section = screen.getByRole('region', { name: 'Observaciones históricas de Profeco en CDMX' });
  expect(section.textContent).toContain('20 registros');
  expect(section.textContent).toContain('no ofertas vigentes');
  expect(section.textContent).toContain('$24.00 MXN');
  expect(section.textContent).toContain('Registro CSV 164344');
  expect(section.textContent).toContain('2026-10-28');
  expect(section.textContent).toContain('Local 176');
  expect(section.textContent).toContain('no contiene un campo de moneda');
});
