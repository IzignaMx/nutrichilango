import { describe, expect, it } from 'vitest';
import { recipeCostEvidence, recipeIngredientMatches } from './recipeCostEvidence';

const recipe = {
  id: 'homemade-tofu-1',
  ingredients: recipeIngredientMatches.filter(match => match.recipeId === 'homemade-tofu-1').map(match => ({
    name: match.name, amount: match.amount, unit: match.unit, pricePerUnit: 0, totalCost: 0, source: '',
  })),
};
describe('Estimaciones de receta con fuentes', () => {
  it('separa costo consumido y compra de paquetes; descarta opción agotada', () => {
    const result = recipeCostEvidence(recipe)!;
    expect(result.complete).toBe(true);
    expect(result.subtotal).toBeCloseTo(16.63636, 4);
    expect(result.basketCost).toBeCloseTo(112.2);
    expect(result.lowerOutlay).toBeNull();
    expect(result.rows[2].offer?.id).toBe('walmart-cj-vinegar-1l');
  });
  it('calcula sólo tres ingredientes de bebida de almendra; no cobra agua filtrada sin evidencia', () => {
    const almondRecipe = {
      id: 'almond-milk-1',
      ingredients: [
        { name: 'Almendras crudas', amount: 200, unit: 'g' },
        { name: 'Agua filtrada', amount: 1000, unit: 'ml' },
        { name: 'Vainilla natural', amount: 5, unit: 'ml' },
        { name: 'Sal marina', amount: 2, unit: 'g' },
      ].map(ingredient => ({ ...ingredient, pricePerUnit: 0, totalCost: 0, source: '' })),
    };
    const result = recipeCostEvidence(almondRecipe)!;
    expect(result.complete).toBe(false);
    expect(result.matched).toBe(3);
    expect(result.rows[0].offer?.id).toBe('clickabasto-almond-250');
    expect(result.rows[1].proportionalCost).toBeNull();
    expect(result.rows[2].offer?.id).toBe('walmart-murralh-250');
    expect(result.subtotal).toBeCloseTo(55.94666667);
    expect(result.basketCost).toBeCloseTo(378.5);
    expect(result.lowerOutlay?.basketCost).toBeCloseTo(253.5);
    expect(result.lowerOutlay?.subtotal).toBeCloseTo(56.84666667);
    expect(result.lowerOutlay?.rows[2].offer?.id).toBe('walmart-murralh-125');
    expect(result.lowerOutlay?.rows[1].offer).toBeUndefined();
    expect(result.lowerOutlay?.purchases.find(purchase => purchase.offer.id === 'walmart-murralh-125')?.packages).toBe(1);
  });
  it('documenta seis ingredientes de harina de garbanzo sin inferir rendimiento', () => {
    const ingredients = [
      { name: 'Harina de garbanzo', amount: 180, unit: 'g' },
      { name: 'Agua', amount: 480, unit: 'ml' },
      { name: 'Levadura nutricional', amount: 24, unit: 'g' },
      { name: 'Sal marina', amount: 6, unit: 'g' },
      { name: 'Cúrcuma en polvo', amount: 3, unit: 'g' },
      { name: 'Pimienta negra', amount: 1, unit: 'g' },
    ].map(ingredient => ({ ...ingredient, pricePerUnit: 0, totalCost: 0, source: '' }));
    const result = recipeCostEvidence({ id: 'chickpea-egg-1', ingredients })!;
    expect(result.complete).toBe(true);
    expect(result.matched).toBe(6);
    expect(result.subtotal).toBeCloseTo(46.04030769230769);
    expect(result.basketCost).toBeCloseTo(250.5);
    expect(result.lowerOutlay?.basketCost).toBeCloseTo(192.5);
    expect(result.rows[0].offer?.id).toBe('eden-chickpea-1000');
    expect(result.lowerOutlay?.rows[0].offer?.id).toBe('semilla-chickpea-250');
  });
  it('conserva cobertura parcial de recetas de lentejas y excluye ofertas agotadas', () => {
    const [bolognese, nuggets] = [{"id":"lentil-bolognese-1","ingredients":[{"name":"Lentejas rojas","amount":300,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Cebolla blanca","amount":200,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Zanahoria","amount":150,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Apio","amount":100,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Jitomate triturado","amount":400,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Pasta de tomate","amount":60,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Aceite de oliva","amount":30,"unit":"ml","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Ajo","amount":15,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Hierbas secas (orégano, albahaca)","amount":5,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Sal marina","amount":8,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""}]},{"id":"lentil-nuggets-1","ingredients":[{"name":"Lentejas rojas","amount":200,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Pan molido integral","amount":100,"unit":"g","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Cebolla","amount":1,"unit":"pieza","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Ajo","amount":3,"unit":"dientes","pricePerUnit":0,"totalCost":0,"source":""},{"name":"Especias (comino, pimentón)","amount":1,"unit":"porción","pricePerUnit":0,"totalCost":0,"source":""}]}];
    const result = recipeCostEvidence(bolognese)!;
    expect(result.complete).toBe(false);
    expect(result.matched).toBe(7);
    expect(result.subtotal).toBeCloseTo(193.42532087589356);
    expect(result.basketCost).toBeCloseTo(501.9);
    expect(result.lowerOutlay?.basketCost).toBeCloseTo(406.9);
    expect(result.rows.find(r => r.ingredient.name === 'Jitomate triturado')?.offer?.id).toBe('walmart-mutti-polpa-400');
    expect(result.rows.find(r => r.ingredient.name === 'Hierbas secas (orégano, albahaca)')?.proportionalCost).toBeNull();
    const nuggetResult = recipeCostEvidence(nuggets)!;
    expect(nuggetResult.matched).toBe(1);
    expect(nuggetResult.complete).toBe(false);
    expect(nuggetResult.subtotal).toBeCloseTo(44);
  });
  it('cuenta todos los paquetes necesarios antes de elegir el menor desembolso', () => {
    const ingredient = { name: 'Ingrediente', amount: 200, unit: 'g', pricePerUnit: 0, totalCost: 0, source: '' };
    const common = { name: 'Ingrediente', unit: 'g' as const, source: 'Tienda', url: 'https://example.com/item', consultedOn: '2026-11-28', availability: 'listed' as const };
    const small = { ...common, id: 'small', amount: 100, priceMXN: 20 };
    const big = { ...common, id: 'big', amount: 500, priceMXN: 70 };
    const matches = [{ recipeId: 'fixture', name: ingredient.name, amount: ingredient.amount, unit: ingredient.unit, offers: [small, big] }];
    const result = recipeCostEvidence({ id: 'fixture', ingredients: [ingredient] }, matches)!;
    expect(result.basketCost).toBe(70);
    expect(result.lowerOutlay?.basketCost).toBe(40);
    expect(result.lowerOutlay?.purchases).toEqual([{ offer: small, packages: 2 }]);
    expect(recipeCostEvidence({ id: 'fixture', ingredients: [ingredient, ingredient] }, matches)!.lowerOutlay).toBeNull();
  });
  it('no infiere otra receta, ni transforma unidades ni cantidades alteradas', () => {
    expect(recipeCostEvidence({ ...recipe, id: 'other' })).toBeNull();
    const partial = recipeCostEvidence({ ...recipe, ingredients: [{ ...recipe.ingredients[0], unit: 'kg' }, ...recipe.ingredients.slice(1)] })!;
    expect(partial.complete).toBe(false);
    expect(partial.matched).toBe(3);
  });
});
