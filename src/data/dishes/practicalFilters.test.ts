import { describe, expect, it } from 'vitest';
import { dishesData } from './index';
import { boundedPreparationMinutes, estimatedPortionCost, matchesPracticalFilters } from './practicalFilters';

describe('Filtros prácticos de datos declarados', () => {
  it('admite duración explícita y excluye esperas adicionales y formatos ambiguos', () => {
    expect(boundedPreparationMinutes('1.5 horas')).toBe(90);
    expect(boundedPreparationMinutes('3 horas (incluye fermentación)')).toBe(180);
    expect(boundedPreparationMinutes('15 min + fermentado')).toBeNull();
    expect(boundedPreparationMinutes('35 min + marinado')).toBeNull();
    expect(boundedPreparationMinutes('30-45 min')).toBeNull();
    expect(boundedPreparationMinutes('desconocido')).toBeNull();
  });
  it('comparte el redondeo visible y no inventa costos ni porciones', () => {
    expect(estimatedPortionCost({ estimatedPrice: 62.8, servings: 5 })).toBe(12.56);
    expect(estimatedPortionCost({ estimatedPrice: 10, servings: 3 })).toBe(3.33);
    expect(estimatedPortionCost({ estimatedPrice: 10, servings: 0 })).toBeNull();
    expect(estimatedPortionCost({ estimatedPrice: NaN, servings: 4 })).toBeNull();
  });
  it('intersecta presupuesto y tiempo y restablece todo sin límites', () => {
    const matches = dishesData.filter(d => matchesPracticalFilters(d.veganVersion, '30', '20')).map(d => d.id);
    expect(matches).toContain('tinga-soya');
    expect(matches).toContain('machaca-soya');
    expect(matches).not.toContain('crema-acida-tradicional');
    expect(matches).not.toContain('licuado-platano');
    expect(dishesData.filter(d => matchesPracticalFilters(d.veganVersion, 'all', 'all'))).toHaveLength(dishesData.length);
  });
});
