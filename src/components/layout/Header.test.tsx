// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

vi.mock('@/components/theme-context', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));
vi.mock('@/store/useNutriStore', () => ({
  useNutriStore: (selector: (state: { generatedPantry: unknown[] }) => unknown) => selector({ generatedPantry: [] }),
}));
afterEach(cleanup);

it('expone el estado del menú móvil y recupera el foco con Escape', () => {
  render(<MemoryRouter><Header /></MemoryRouter>);
  const button = screen.getByRole('button', { name: 'Menú de navegación' });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  const nav = screen.getByRole('navigation', { name: 'Navegación móvil' });
  expect(nav.id).toBe(button.getAttribute('aria-controls'));
  const link = nav.querySelector('a');
  expect(link).toBeTruthy();
  link?.focus();
  fireEvent.keyDown(link!, { key: 'Escape' });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(button);
  expect(screen.queryByRole('navigation', { name: 'Navegación móvil' })).toBeNull();
});
