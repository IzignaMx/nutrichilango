// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import OptimizedComparisonTable from '@/components/OptimizedComparisonTable';
import type { ProductVariant, Store } from '@/data/types';
import { useBestPriceComparisons } from './useBestPriceComparisons';

function variant(name: string, observedAt: string): ProductVariant {
  const url = 'https://example.test/' + encodeURIComponent(name);
  return { name, isCommercial: true, price: 40, unit: '1 L', pricePerUnit: 40, brand: 'Prueba', url, lastUpdated: observedAt,
    priceEvidence: { observedAt, observedUnit: '1 L', price: 40, currency: 'MXN',
      productUrl: url, sku: name, merchant: 'Prueba', channel: 'online' } };
}
const stores: Store[] = [{
  id: '1', name: 'Prueba', location: 'CDMX', coordinates: [0, 0], storeType: 'market', hasPromotion: false,
  products: [{ id: 'p', category: 'dairy', comparisonType: 'animal-vs-commercial',
    traditional: variant('Leche Entera', '2026-12-01T12:00:00Z'),
    plantBased: variant('Leche de Soya', '2026-12-02T12:00:00Z'),
    priceDifferencePercent: 0, availability: { traditional: true, plantBased: true } }],
}];

function Results({ mode }: { mode: 'verified' | 'historical' }) {
  const pairs = useBestPriceComparisons(stores, 'all', mode);
  return <OptimizedComparisonTable comparisons={pairs} sortBy="store-name" />;
}

afterEach(() => { cleanup(); vi.useRealTimers(); });

it.each(['traditional', 'plantBased'] as const)('excluye el par si falta el precio de %s', side => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-03T12:00:00Z'));
  const pair = stores[0].products[0];
  const missing = { ...pair, [side]: { ...pair[side], price: 0, priceEvidence: undefined } };
  const { result } = renderHook(() => useBestPriceComparisons([{ ...stores[0], products: [missing] }]));
  expect(result.current).toEqual([]);
});

it('retira el par al vencer un solo lado sin cambiar filtros y conserva las referencias en el historial', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
  const { rerender } = render(<Results mode="verified" />);
  expect(screen.getByText('Leche Entera vs Leche de Soya')).toBeTruthy();
  expect(screen.queryByText('Opciones económicas observadas')).toBeNull();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.getByText('No se encontraron comparaciones')).toBeTruthy();
  expect(screen.queryByText('Leche Entera vs Leche de Soya')).toBeNull();
  rerender(<Results mode="historical" />);
  expect(screen.getByText('Opciones económicas observadas')).toBeTruthy();
  rerender(<Results mode="verified" />);
  expect(screen.getByText('No se encontraron comparaciones')).toBeTruthy();
});
