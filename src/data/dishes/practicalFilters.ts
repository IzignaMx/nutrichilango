import type { VeganDish } from './types';

export const preparationLimits = ['15', '30', '45', '60', '120'] as const;
export const portionBudgetLimits = ['10', '20', '30', '50', '75'] as const;
export type PreparationLimit = 'all' | typeof preparationLimits[number];
export type PortionBudgetLimit = 'all' | typeof portionBudgetLimits[number];

// Solo se admite la duración explícita sin una espera adicional no cuantificada.
export function boundedPreparationMinutes(value: string): number | null {
  const match = /^(\d+(?:[.,]\d+)?)\s*(min(?:utos)?|horas?)(?:\s*\(incluye fermentación\))?$/i.exec(value.trim());
  if (!match) return null;
  const minutes = Number(match[1].replace(',', '.')) * (match[2].toLowerCase().startsWith('hora') ? 60 : 1);
  return Number.isFinite(minutes) && minutes > 0 ? minutes : null;
}

export function estimatedPortionCost(dish: Pick<VeganDish, 'estimatedPrice' | 'servings'>): number | null {
  if (!Number.isFinite(dish.estimatedPrice) || dish.estimatedPrice <= 0 ||
      !Number.isFinite(dish.servings) || dish.servings <= 0) return null;
  return Number((dish.estimatedPrice / dish.servings).toFixed(2));
}

export function matchesPracticalFilters(dish: VeganDish, time: PreparationLimit, budget: PortionBudgetLimit): boolean {
  if (time !== 'all') {
    const minutes = boundedPreparationMinutes(dish.prepTime);
    if (minutes === null || minutes > Number(time)) return false;
  }
  if (budget !== 'all') {
    const cost = estimatedPortionCost(dish);
    if (cost === null || cost > Number(budget)) return false;
  }
  return true;
}
