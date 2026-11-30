import type { VeganDish } from './types';

export const MAX_RECIPE_SERVINGS = 24;

// Conserva las cantidades y costos históricos originales. No reconstruye
// importes por paquete, rendimiento ni costos a partir del precio unitario.
export function scaleRecipe(recipe: VeganDish, servings: number) {
  if (!Number.isInteger(servings) || servings < 1 || servings > MAX_RECIPE_SERVINGS ||
      !Number.isInteger(recipe.servings) || recipe.servings < 1 ||
      !Number.isFinite(recipe.estimatedPrice) || recipe.estimatedPrice < 0 ||
      recipe.ingredients.some(i => !Number.isFinite(i.amount) || i.amount <= 0 ||
        !Number.isFinite(i.totalCost) || i.totalCost < 0)) return null;
  const factor = servings / recipe.servings;
  const ingredients = recipe.ingredients.map(ingredient => ({
    ...ingredient,
    amount: ingredient.amount * factor,
    totalCost: ingredient.totalCost * factor,
  }));
  const totalIngredientCost = ingredients.reduce((sum, ingredient) => sum + ingredient.totalCost, 0);
  return { servings, ingredients, totalIngredientCost,
    costPerServing: totalIngredientCost / servings,
    estimatedPrice: recipe.estimatedPrice * factor };
}

export function formatScaledAmount(amount: number) {
  return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 3, useGrouping: false }).format(amount);
}
