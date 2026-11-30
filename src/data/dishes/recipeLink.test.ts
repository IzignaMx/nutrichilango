import { describe, it, expect } from 'vitest';
import { dishesData } from './index';
import { recipeKey, buildRecipeLink, resolveRecipeLink } from './recipeLink';

describe('Enlaces individuales de recetas', () => {
  it('distingue las 35 recetas incluso si comparten ID', () => {
    expect(new Set(dishesData.map(recipeKey)).size).toBe(35);
    for (const dish of dishesData) {
      const url = new URL(buildRecipeLink(recipeKey(dish), 8)!);
      const resolved = resolveRecipeLink(url.searchParams, dishesData);
      expect(resolved?.dish).toBe(dish);
      expect(resolved?.servings).toBe(8);
      expect([...url.searchParams.keys()]).toEqual(['receta', 'porciones']);
    }
  });
  it('rechaza recetas desconocidas y parámetros duplicados', () => {
    expect(resolveRecipeLink(new URLSearchParams('receta=mole-pollo'), dishesData)).toBeNull();
    expect(resolveRecipeLink(new URLSearchParams('receta=mexican/mole-pollo&receta=plato-fuerte/mole-pollo'), dishesData)).toBeNull();
  });
  it('usa porciones originales si falta o es inválido el ajuste', () => {
    for (const input of ['', '0', '25', '1.5', '1e1', '08', '8&porciones=9']) {
      const result = resolveRecipeLink(new URLSearchParams('receta=mexican/tinga-soya&porciones=' + input), dishesData);
      expect(result?.servings).toBe(4);
    }
    expect(buildRecipeLink('mexican/tinga-soya', 25)).toBeNull();
    expect(buildRecipeLink('https://example.com', 8)).toBeNull();
  });
});
