import type { DishComparison } from './types';
import { MAX_RECIPE_SERVINGS } from './scaleRecipe';

export const RECIPE_CATALOG_URL = 'https://nutrichilango.izignamx.com/dishes-comparison/';

export function recipeKey(dish: Pick<DishComparison, 'category' | 'id'>) {
  return dish.category + '/' + dish.id;
}

export function buildRecipeLink(key: string, servings: number): string | null {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(key) ||
      !Number.isInteger(servings) || servings < 1 || servings > MAX_RECIPE_SERVINGS) return null;
  const url = new URL(RECIPE_CATALOG_URL);
  url.searchParams.set('receta', key);
  url.searchParams.set('porciones', String(servings));
  return url.toString();
}

export function resolveRecipeLink(params: URLSearchParams, dishes: readonly DishComparison[]) {
  const keys = params.getAll('receta');
  if (keys.length !== 1) return null;
  const dish = dishes.find(item => recipeKey(item) === keys[0]);
  if (!dish) return null;
  const values = params.getAll('porciones');
  const parsed = values.length === 1 && /^[1-9][0-9]*$/.test(values[0]) ? Number(values[0]) : NaN;
  const value = Number.isInteger(parsed) && parsed <= MAX_RECIPE_SERVINGS ? parsed : dish.veganVersion.servings;
  return { dish, servings: value };
}
