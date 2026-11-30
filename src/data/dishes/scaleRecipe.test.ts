import { describe, expect, it } from 'vitest';
import { dishesData } from './index';
import { scaleRecipe, formatScaledAmount } from './scaleRecipe';

const tamales = dishesData.find(d => d.id === 'tamales')!.veganVersion;
describe('Escalado proporcional de recetas', () => {
  it('duplica cantidades e importes sin mutar la receta ni confundir estimaciones', () => {
    const original = structuredClone(tamales);
    const scaled = scaleRecipe(tamales, 24)!;
    expect(scaled.ingredients[0].amount).toBe(2);
    expect(scaled.ingredients[0].totalCost).toBe(44);
    expect(scaled.ingredients[0].pricePerUnit).toBe(22);
    expect(scaled.totalIngredientCost).toBeCloseTo(268.90);
    expect(scaled.estimatedPrice).toBe(197);
    expect(scaled.costPerServing).toBeCloseTo(134.45 / 12);
    expect(tamales).toEqual(original);
  });
  it('permite cantidades fraccionarias conservando unidades y sin redondear compras', () => {
    const scaled = scaleRecipe(tamales, 1)!;
    expect(scaled.ingredients[0].unit).toBe('kg');
    expect(scaled.ingredients[0].amount).toBeCloseTo(1 / 12);
    expect(formatScaledAmount(scaled.ingredients[0].amount)).toBe('0.083');
    expect(scaled.ingredients[2].amount).toBeCloseTo(20 / 12);
  });
  it('rechaza porciones inválidas y comprueba el catálogo completo', () => {
    for (const count of [0, -1, 1.5, 25, NaN, Infinity]) expect(scaleRecipe(tamales, count)).toBeNull();
    expect(scaleRecipe({ ...tamales, servings: 0 }, 1)).toBeNull();
    for (const dish of dishesData) {
      const recipe = dish.veganVersion;
      const scaled = scaleRecipe(recipe, recipe.servings)!;
      expect(scaled.ingredients).toEqual(recipe.ingredients);
      expect(scaled.estimatedPrice).toBe(recipe.estimatedPrice);
    }
  });
});
