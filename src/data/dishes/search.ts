import type { DishComparison } from './types';
import { getMainIngredient, mainIngredientLabels } from './mainIngredient';

// Alias léxicos: no sustituyen ingredientes ni determinan si una receta es adecuada.
const aliases = [
  ['soya', 'soja'],
  ['yaca', 'jackfruit'],
  ['anacardo', 'anacardos', 'cashew', 'cashews', 'nuez de la india', 'nueces de la india'],
  ['frijol', 'frijoles'],
  ['lenteja', 'lentejas'],
  ['garbanzo', 'garbanzos'],
  ['platano', 'platanos'],
  ['seta', 'setas'],
  ['jitomate', 'jitomates', 'tomate rojo', 'tomates rojos'],
  ['espagueti', 'spaghetti'],
  ['aquafaba', 'agua de garbanzo'],
] as const;

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function canonicalize(text: string): string {
  let value = ' ' + normalize(text) + ' ';
  for (const group of aliases) {
    // Los límites entre palabras evitan coincidencias parciales no equivalentes.
    for (const alias of [...group].sort((a, b) => b.length - a.length)) {
      value = value.replace(new RegExp('(?<= )' + alias + '(?= )', 'g'), group[0]);
    }
  }
  return value.trim();
}

const ignored = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'con', 'y']);
const tokens = (text: string) => text.split(' ').filter(word => word && !ignored.has(word));

export function matchesDishSearch(dish: DishComparison, query: string): boolean {
  const terms = tokens(canonicalize(query));
  if (!terms.length) return true;
  const principal = getMainIngredient(dish);
  const fields = [dish.traditional.name, dish.veganVersion.name,
    ...dish.veganVersion.ingredients.map(ingredient => ingredient.name),
    ...(principal ? [mainIngredientLabels[principal.id]] : [])];
  const searchable = new Set(fields.flatMap(field => [
    ...tokens(normalize(field)), ...tokens(canonicalize(field)),
  ]));
  return terms.every(term => searchable.has(term));
}
