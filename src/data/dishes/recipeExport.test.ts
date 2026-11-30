import { describe, expect, it } from 'vitest';
import { dishesData } from './index';
import { formatRecipeExport, splitRecipePrintSections } from './recipeExport';

describe('Ficha de receta compartible', () => {
  const recipe = dishesData.find(d => d.id === 'tamales')!.veganVersion;
  it('conserva las cantidades elegidas, fuentes declaradas y pasos originales', () => {
    const text = formatRecipeExport(recipe, 24)!;
    expect(text).toContain(recipe.name);
    expect(text).toContain('24 porciones');
    expect(text).toContain('12 porciones originales');
    expect(text).toContain('2 kg');
    expect(text).toContain(recipe.ingredients[0].source);
    expect(text).toContain('$197.00 MXN');
    expect(text).toContain('$268.90 MXN');
    expect(text).toContain('no cotizaciones');
    expect(text).toContain('No garantiza ausencia de alérgenos');
    expect(text).toContain('1. ' + recipe.instructions[0]);
    expect(text).toContain('https://nutrichilango.izignamx.com/dishes-comparison/');
    const shared = formatRecipeExport(recipe, 24, 'mexican/tamales')!;
    expect(shared).toContain('Enlace de receta: https://nutrichilango.izignamx.com/dishes-comparison/?receta=mexican%2Ftamales&porciones=24');
    expect(shared).not.toContain('despensa=');
  });
  it('rechaza cantidades inválidas y exporta todas las recetas originales', () => {
    expect(formatRecipeExport(recipe, 0)).toBeNull();
    for (const dish of dishesData) {
      expect(formatRecipeExport(dish.veganVersion, dish.veganVersion.servings)).toContain(dish.veganVersion.name);
    }
  });
});

it('conserva juntos los pasos y el cierre de la ficha para todas las recetas', () => {
  for (const dish of dishesData) {
    const text = formatRecipeExport(dish.veganVersion, dish.veganVersion.servings)!;
    const sections = splitRecipePrintSections(text);
    expect(sections.stepsAndFooter[0]).toBe('Pasos originales para ' + dish.veganVersion.servings + ' porciones');
    expect(sections.stepsAndFooter).toContain(dish.veganVersion.instructions.length + '. ' + dish.veganVersion.instructions.at(-1));
    expect(sections.beforeSteps.join('\n')).toContain('No garantiza ausencia');
    expect([sections.title, ...sections.beforeSteps, ...sections.stepsAndFooter].join('\n')).toBe(text);
  }
});

it('no presenta como hechos comparaciones nutricionales no verificadas en las descripciones', () => {
  for (const dish of dishesData) {
    expect(dish.veganVersion.description).not.toMatch(/supera(?:ndo)? la proteína|más proteína que|mayor proteína|mejor perfil nutricional|más nutritiva|más ligera|rica en proteína|rica en antioxidantes|desayuno proteico/i);
  }
});
