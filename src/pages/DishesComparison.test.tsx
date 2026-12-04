// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { dishesData } from '@/data/dishes';
import { MemoryRouter } from 'react-router-dom';
import { useNutriStore } from '@/store/useNutriStore';
import { PANTRY_PRODUCTS } from '@/data/pantry/products';
import DishesComparison from './DishesComparison';

it('distingue el costo estimado por porción de un ahorro o beneficio garantizado', () => {
  render(<MemoryRouter><DishesComparison /></MemoryRouter>);

  expect(screen.getByText(String(dishesData.length), { exact: true })).toBeTruthy();
  expect(screen.getByRole('combobox', { name: 'Ingrediente principal' })).toBeTruthy();
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(2);
  expect(screen.getByText('Alternativas de origen vegetal', { exact: true })).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toMatch(/costo estimado.*por porción.*precios de referencia/i);
  expect(screen.queryByText(/duplica los beneficios|cuestan hasta 40% menos|Mejor Opción|Cargando la comparación/i)).toBeNull();
  expect(screen.getAllByText('Mole Poblano con Pollo', { exact: true })).toHaveLength(2);
  expect(screen.getAllByText('Pastas', { exact: true })).toHaveLength(3);
});

afterEach(() => { cleanup(); useNutriStore.getState().resetPantry(); });

it('filtra por el principal de la lista, sin confundir tofu con soya texturizada', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-001'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1']}><DishesComparison /></MemoryRouter>);
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(2);
  expect(screen.queryAllByText('Principal: Soya texturizada', { exact: true })).toHaveLength(0);
  expect(screen.getByText(/no demuestra que tengas los productos/i)).toBeTruthy();
  fireEvent.click(screen.getByRole('checkbox', { name: /ingrediente principal de mi lista/i }));
  expect(screen.getAllByText('Principal: Soya texturizada', { exact: true }).length).toBeGreaterThan(0);
});

it('permite volver a todas las recetas si no existe una lista guardada', () => {
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1']}><DishesComparison /></MemoryRouter>);
  expect(screen.getByText(/todavía no hay una lista de despensa/i)).toBeTruthy();
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(2);
});

it('explica las variantes de soya y mantiene los ingredientes sin vínculo', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-003'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1']}><DishesComparison /></MemoryRouter>);
  expect(screen.getAllByText('Principal: Soya texturizada', { exact: true })).toHaveLength(10);
  expect(screen.getAllByText(/requiere revisar presentación o preparación/i)).toHaveLength(10);
  expect(screen.getAllByText(/comprueba que la soya sea de textura/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/sin vínculo verificado/i).length).toBeGreaterThan(0);
});

it('no inventa recetas de tempeh cuando no hay correspondencias del principal', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-002'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1']}><DishesComparison /></MemoryRouter>);
  expect(screen.getByText(/no hay coincidencias con el ingrediente principal/i)).toBeTruthy();
  expect(screen.queryAllByText('Principal: Tofu', { exact: true })).toHaveLength(0);
});

it('permite declarar disponibilidad sin cambiar la lista y muestra cantidades originales', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-001'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1']}><DishesComparison /></MemoryRouter>);
  fireEvent.click(screen.getByText('Confirmar lo que tengo en casa (opcional)'));
  const control = screen.getByRole('combobox', { name: 'Disponibilidad: Tofu firme' });
  expect((control as HTMLSelectElement).value).toBe('unknown');
  fireEvent.change(control, { target: { value: 'available' } });
  expect(screen.getAllByText(/producto confirmado por ti; cantidad sin comprobar/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/cantidad de receta:/i).length).toBeGreaterThan(0);
  expect(useNutriStore.getState().generatedPantry.map(p => p.id)).toEqual(['pro-001']);
  fireEvent.change(control, { target: { value: 'missing' } });
  expect(screen.getAllByText(/producto declarado como faltante/i).length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole('button', { name: 'Borrar confirmaciones' }));
  expect((control as HTMLSelectElement).value).toBe('unknown');
});

it('prioriza coincidencias exactas por decisión voluntaria sin necesitar lista de compras', () => {
  render(<MemoryRouter><DishesComparison /></MemoryRouter>);
  fireEvent.click(screen.getByText('Confirmar lo que tengo en casa (opcional)'));
  fireEvent.change(screen.getByRole('combobox', { name: 'Disponibilidad: Tofu firme' }), { target: { value: 'available' } });
  fireEvent.click(screen.getByRole('checkbox', { name: /priorizar recetas con más productos confirmados/i }));
  expect(screen.getAllByRole('heading', { level: 3 })[0].textContent).toMatch(/Lasaña|César/i);
  expect(screen.getAllByText(/Coincidencias exactas:/).length).toBeGreaterThan(1);
  expect(useNutriStore.getState().generatedPantry).toEqual([]);
});

it('combina búsqueda normalizada con la despensa y permite limpiar', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-001'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1']}><DishesComparison /></MemoryRouter>);
  const search = screen.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' });
  fireEvent.change(search, { target: { value: 'LASANA tofu' } });
  expect(screen.getByText('1 platillo encontrado', { exact: true })).toBeTruthy();
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(1);
  fireEvent.change(search, { target: { value: 'soja texturizada' } });
  expect(screen.getByText('No se encontraron platillos')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(2);
  expect(useNutriStore.getState().generatedPantry.map(p => p.id)).toEqual(['pro-001']);
});

it('combina tiempo máximo y presupuesto histórico con búsqueda, sin cambiar datos', () => {
  render(<MemoryRouter><DishesComparison /></MemoryRouter>);
  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' }), { target: { value: 'tinga' } });
  const time = screen.getByRole('combobox', { name: 'Tiempo indicado máximo' });
  const budget = screen.getByRole('combobox', { name: 'Presupuesto estimado por porción' });
  fireEvent.change(time, { target: { value: '30' } });
  fireEvent.change(budget, { target: { value: '20' } });
  expect(screen.getByText('1 platillo encontrado', { exact: true })).toBeTruthy();
  expect(screen.getByText(/no es cotización, compra de paquetes/i)).toBeTruthy();
  fireEvent.change(budget, { target: { value: '10' } });
  expect(screen.getByText('No se encontraron platillos')).toBeTruthy();
  fireEvent.change(budget, { target: { value: 'all' } });
  fireEvent.change(time, { target: { value: '15' } });
  expect(screen.getByText('No se encontraron platillos')).toBeTruthy();
  fireEvent.change(time, { target: { value: 'all' } });
  expect(screen.getByText('1 platillo encontrado', { exact: true })).toBeTruthy();
});

it('filtra por equipo indicado y técnica, sin confundir alternativas opcionales', () => {
  render(<MemoryRouter><DishesComparison /></MemoryRouter>);
  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' }), { target: { value: 'tinga' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Técnica de preparación mencionada' }), { target: { value: 'sauteed' } });
  fireEvent.click(screen.getByRole('checkbox', { name: /^Horno$/ }));
  expect(screen.getByText('1 platillo encontrado', { exact: true })).toBeTruthy();
  fireEvent.click(screen.getByRole('checkbox', { name: /^Licuadora$/ }));
  expect(screen.getByText('No se encontraron platillos')).toBeTruthy();
  fireEvent.click(screen.getByRole('checkbox', { name: /^Licuadora$/ }));
  expect(screen.getByText('1 platillo encontrado', { exact: true })).toBeTruthy();
  expect(screen.getByText(/no garantiza que puedas preparar la receta sin él/i)).toBeTruthy();
});

it('abre la variante exacta y las porciones de un enlace sin depender de la despensa', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-001'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?receta=mexican%2Ftinga-soya&porciones=8&despensa=1']}><DishesComparison /></MemoryRouter>);
  expect(screen.getByRole('dialog', { name: /Tinga de Soya Texturizada Tradicional/ })).toBeTruthy();
  expect((screen.getByRole('combobox', { name: 'Porciones de la receta' }) as HTMLSelectElement).value).toBe('8');
  expect(screen.getByText(/Estimación proporcional del platillo: \$109\.20 MXN/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(useNutriStore.getState().generatedPantry.map(p => p.id)).toEqual(['pro-001']);
});

it('informa un enlace ambiguo y conserva el catálogo', () => {
  render(<MemoryRouter initialEntries={['/dishes-comparison?receta=mole-pollo']}><DishesComparison /></MemoryRouter>);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByText(/La receta de este enlace no se encontró/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Quitar enlace de receta' }));
  expect(screen.queryByText(/La receta de este enlace no se encontró/)).toBeNull();
});

it('aplica una meta voluntaria de frijoles y permite quitar los filtros', () => {
  render(<MemoryRouter initialEntries={['/dishes-comparison?objetivo=frijoles']}><DishesComparison /></MemoryRouter>);
  expect(screen.getByText('Meta de inicio: Cocinar con frijoles')).toBeTruthy();
  expect(screen.getAllByText('Principal: Frijoles', { exact: true })).toHaveLength(2);
  expect(screen.queryAllByText('Principal: Tofu', { exact: true })).toHaveLength(0);
  fireEvent.click(screen.getByRole('button', { name: 'Quitar meta de inicio y sus filtros' }));
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(2);
});

it('aplica presupuesto histórico y equipo mediante los mismos filtros editables', () => {
  const { unmount } = render(<MemoryRouter initialEntries={['/dishes-comparison?objetivo=economicas']}><DishesComparison /></MemoryRouter>);
  expect((screen.getByRole('combobox', { name: 'Presupuesto estimado por porción' }) as HTMLSelectElement).value).toBe('20');
  expect(screen.getByText(/No son cotizaciones actuales ni el importe de una compra completa/)).toBeTruthy();
  unmount();
  render(<MemoryRouter initialEntries={['/dishes-comparison?objetivo=sin-horno']}><DishesComparison /></MemoryRouter>);
  expect((screen.getByRole('checkbox', { name: /^Horno$/ }) as HTMLInputElement).checked).toBe(true);
});

it('devuelve el foco a la búsqueda cuando el botón de limpiar desaparece', () => {
  render(<MemoryRouter><DishesComparison /></MemoryRouter>);
  const search = screen.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' });
  fireEvent.change(search, { target: { value: 'sin coincidencia' } });
  const clear = screen.getByRole('button', { name: 'Limpiar búsqueda' });
  clear.focus();
  expect(document.activeElement).toBe(clear);
  fireEvent.click(clear);
  expect(screen.queryByRole('button', { name: 'Limpiar búsqueda' })).toBeNull();
  expect(document.activeElement).toBe(search);
  expect(screen.getByText('35 platillos encontrados', { exact: true })).toBeTruthy();
});

it('restablece filtros del catálogo y conserva la despensa y sus confirmaciones', () => {
  useNutriStore.getState().setGeneratedPantry(PANTRY_PRODUCTS.filter(p => p.id === 'pro-001'));
  render(<MemoryRouter initialEntries={['/dishes-comparison?despensa=1&objetivo=sin-horno']}><DishesComparison /></MemoryRouter>);
  fireEvent.click(screen.getByText('Confirmar lo que tengo en casa (opcional)'));
  const availability = screen.getByRole('combobox', { name: 'Disponibilidad: Tofu firme' }) as HTMLSelectElement;
  fireEvent.change(availability, { target: { value: 'available' } });
  const search = screen.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' }) as HTMLInputElement;
  fireEvent.change(search, { target: { value: 'no existe' } });
  const time = screen.getByRole('combobox', { name: 'Tiempo indicado máximo' }) as HTMLSelectElement;
  const budget = screen.getByRole('combobox', { name: 'Presupuesto estimado por porción' }) as HTMLSelectElement;
  const technique = screen.getByRole('combobox', { name: 'Técnica de preparación mencionada' }) as HTMLSelectElement;
  fireEvent.change(time, { target: { value: '15' } });
  fireEvent.change(budget, { target: { value: '10' } });
  fireEvent.change(technique, { target: { value: 'sauteed' } });
  expect(screen.getByText('No se encontraron platillos')).toBeTruthy();
  const reset = screen.getByRole('button', { name: 'Restablecer filtros del catálogo' });
  reset.focus();
  fireEvent.click(reset);
  expect(search.value).toBe('');
  expect(time.value).toBe('all');
  expect(budget.value).toBe('all');
  expect(technique.value).toBe('all');
  expect((screen.getByRole('checkbox', { name: /^Horno$/ }) as HTMLInputElement).checked).toBe(false);
  expect(screen.queryByText(/Meta de inicio:/)).toBeNull();
  expect((screen.getByRole('checkbox', { name: /ingrediente principal de mi lista/i }) as HTMLInputElement).checked).toBe(true);
  expect(availability.value).toBe('available');
  expect(screen.getAllByText('Principal: Tofu', { exact: true })).toHaveLength(2);
  expect(useNutriStore.getState().generatedPantry.map(p => p.id)).toEqual(['pro-001']);
  expect(document.activeElement).toBe(reset);
});
