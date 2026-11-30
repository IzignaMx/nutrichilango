// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { dishesData } from '@/data/dishes';
import VeganRecipeModal from './VeganRecipeModal';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('distingue el subtotal de ingredientes de la estimación de la receta', () => {
  const recipe = dishesData.find(dish => dish.id === 'tamales')!.veganVersion;
  render(<VeganRecipeModal isOpen onClose={() => {}} recipe={recipe} />);
  expect(screen.getByText('Subtotal de ingredientes', { exact: true })).toBeTruthy();
  expect(screen.getByText(/Estimación del platillo en el comparador: \$98\.50 MXN.*\$134\.45 MXN/i)).toBeTruthy();
  expect(screen.getByText(/no cotizaciones actuales/i)).toBeTruthy();
});

it('escala cantidades e importes de referencia y reinicia al reabrir', () => {
  const recipe = dishesData.find(dish => dish.id === 'tamales')!.veganVersion;
  const { rerender } = render(<VeganRecipeModal isOpen onClose={() => {}} recipe={recipe} />);
  const servings = screen.getByRole('combobox', { name: 'Porciones de la receta' });
  fireEvent.change(servings, { target: { value: '24' } });
  expect(screen.getByText(/Estimación proporcional del platillo: \$197\.00 MXN/)).toBeTruthy();
  expect(screen.getByText(/subtotal de ingredientes listados es \$268\.90 MXN/i)).toBeTruthy();
  expect(screen.getByText('2 kg', { exact: true })).toBeTruthy();
  expect(screen.getByText(/pasos originales para 12 porciones/i)).toBeTruthy();
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByText(recipe.instructions[0], { exact: true })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Restablecer porciones originales' }));
  expect((servings as HTMLSelectElement).value).toBe('12');
  fireEvent.change(servings, { target: { value: '6' } });
  rerender(<VeganRecipeModal isOpen={false} onClose={() => {}} recipe={recipe} />);
  rerender(<VeganRecipeModal isOpen onClose={() => {}} recipe={recipe} />);
  expect((screen.getByRole('combobox', { name: 'Porciones de la receta' }) as HTMLSelectElement).value).toBe('12');
});

it('ofrece texto seleccionable cuando no está disponible el portapapeles', async () => {
  const recipe = dishesData.find(dish => dish.id === 'tamales')!.veganVersion;
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error('Sin permiso')) } });
  try {
    render(<VeganRecipeModal isOpen onClose={() => {}} recipe={recipe} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Porciones de la receta' }), { target: { value: '24' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copiar ficha de receta' }));
    const fallback = await screen.findByRole('textbox', { name: 'Ficha para copiar manualmente' }) as HTMLTextAreaElement;
    expect(fallback.value).toContain('24 porciones');
    expect(fallback.value).toContain('$197.00 MXN');
    expect(fallback.readOnly).toBe(true);
  } finally {
    if (original) Object.defineProperty(navigator, 'clipboard', original);
    else Reflect.deleteProperty(navigator, 'clipboard');
  }
});

it('presenta avisos de ingredientes y no afirma seguridad para alergias', () => {
  const recipe = dishesData.find(dish => dish.id === 'tinga-soya')!.veganVersion;
  render(<VeganRecipeModal isOpen onClose={() => {}} recipe={recipe} />);
  expect(screen.getByText('Soya: Soya texturizada gruesa', { exact: true })).toBeTruthy();
  expect(screen.getByText(/Revisa composición y etiqueta de:.*Caldo vegetal concentrado/)).toBeTruthy();
  expect(screen.getByText(/No garantiza ausencia de alérgenos/)).toBeTruthy();
});
