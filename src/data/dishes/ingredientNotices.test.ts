import { describe, it, expect } from 'vitest';
import { dishesData } from './index';
import { recipeIngredientNotices, formatIngredientNotices } from './ingredientNotices';

const ingredients = (id: string) => dishesData.find(d => d.id === id)!.veganVersion.ingredients;
describe('Avisos de ingredientes declarados', () => {
  it('identifica ingredientes concretos sin inferir trazas', () => {
    const tinga = recipeIngredientNotices(ingredients('tinga-soya'));
    expect(tinga.mentions).toContainEqual({ group: 'Soya', ingredients: ['Soya texturizada gruesa'] });
    expect(tinga.review).toContain('Caldo vegetal concentrado');
    const mole = recipeIngredientNotices(ingredients('mole-pollo'));
    expect(mole.mentions.map(m => m.group)).toEqual(expect.arrayContaining(['Trigo o gluten', 'Nueces de árbol', 'Cacahuate', 'Ajonjolí']));
    expect(mole.review).toContain('Chocolate de mesa');
  });
  it('no confunde nombres vegetales ni declara ausencia de alérgenos', () => {
    const pozole = recipeIngredientNotices(ingredients('pozole'));
    expect(pozole.mentions.map(m => m.group)).not.toContain('Cacahuate');
    const milanesa = recipeIngredientNotices(ingredients('milanesa-pollo'));
    expect(milanesa.mentions.map(m => m.group)).not.toContain('Huevo');
    expect(milanesa.review).toContain('Leche vegetal');
    expect(formatIngredientNotices(ingredients('tamales')).join(' ')).toContain('No garantiza ausencia');
  });
  it('distingue avena de trigo y pide comprobar ingredientes compuestos', () => {
    expect(recipeIngredientNotices(ingredients('licuado-platano')).mentions).toContainEqual({ group: 'Avena', ingredients: ['Leche de avena casera'] });
    expect(recipeIngredientNotices(ingredients('espagueti-bolonesa')).review).toEqual(expect.arrayContaining(['Espagueti integral', 'Vino tinto para cocinar']));
    expect(recipeIngredientNotices(ingredients('ensalada-cesar')).mentions.map(m => m.group)).toEqual(expect.arrayContaining(['Soya', 'Mostaza', 'Nueces de árbol']));
  });
});
