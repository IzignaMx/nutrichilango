import { describe, it, expect } from 'vitest';
import { dishesData } from './index';
import { starterGoals, getStarterGoal, starterGoalPath } from './starterGoals';
import { matchesDishSearch } from './search';
import { matchesPracticalFilters } from './practicalFilters';
import { matchesPreparationEvidence } from './preparationEvidence';
import { getMainIngredient } from './mainIngredient';

describe('Metas prácticas para comenzar', () => {
  it('cada ruta tiene resultados con los filtros reales de catálogo', () => {
    for (const goal of starterGoals) {
      const url = new URL(starterGoalPath(goal.id), 'https://nutrichilango.izignamx.com');
      expect([...url.searchParams.keys()]).toEqual(['objetivo']);
      expect(getStarterGoal(url.searchParams)).toEqual(goal);
      const results = dishesData.filter(d => matchesDishSearch(d, goal.search) &&
        (goal.ingredient === 'all' || getMainIngredient(d)?.id === goal.ingredient) &&
        matchesPracticalFilters(d.veganVersion, 'all', goal.budget) &&
        matchesPreparationEvidence(d.veganVersion, goal.excludedEquipment, 'all'));
      expect(results.length).toBeGreaterThan(0);
    }
  });
  it('no aplica metas desconocidas o duplicadas', () => {
    expect(getStarterGoal(new URLSearchParams('objetivo=otro'))).toBeUndefined();
    expect(getStarterGoal(new URLSearchParams('objetivo=frijoles&objetivo=tacos'))).toBeUndefined();
  });
  it('usa los filtros existentes y no presupone seguridad o precios actuales', () => {
    expect(getStarterGoal(new URLSearchParams('objetivo=frijoles'))?.ingredient).toBe('frijoles');
    expect(getStarterGoal(new URLSearchParams('objetivo=tacos'))?.search).toBe('tacos');
    expect(getStarterGoal(new URLSearchParams('objetivo=economicas'))?.budget).toBe('20');
    expect(getStarterGoal(new URLSearchParams('objetivo=sin-horno'))?.excludedEquipment).toEqual(['oven']);
  });
});
