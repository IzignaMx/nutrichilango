// @vitest-environment jsdom
import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Guide from './Guide';

afterEach(cleanup);
it('ofrece metas voluntarias y una acción independiente para la despensa', () => {
  render(<MemoryRouter><Guide /></MemoryRouter>);
  expect(screen.getByText(/No necesitas registrarte ni definirte como vegano/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Ver recetas: cocinar con frijoles' }).getAttribute('href')).toBe('/dishes-comparison?objetivo=frijoles');
  expect(screen.getByRole('link', { name: 'Ver recetas: probar tacos vegetales' }).getAttribute('href')).toBe('/dishes-comparison?objetivo=tacos');
  expect(screen.getByRole('link', { name: 'Ver recetas: comidas con presupuesto ajustado' }).getAttribute('href')).toBe('/dishes-comparison?objetivo=economicas');
  expect(screen.getByRole('link', { name: 'Ver recetas: cocinar sin horno' }).getAttribute('href')).toBe('/dishes-comparison?objetivo=sin-horno');
  expect(screen.getByRole('link', { name: 'Crea tu lista de despensa' }).getAttribute('href')).toBe('/despensa');
});
