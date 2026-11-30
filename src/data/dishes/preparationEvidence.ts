import type { VeganDish } from './types';

// Sólo se clasifican menciones explícitas en las instrucciones de la versión vegetal.
// No son listas exhaustivas de utensilios ni validaciones de técnicas alternativas.
export const equipmentLabels = {
  oven: 'Horno',
  blender: 'Licuadora',
  pressure: 'Olla de presión',
  steamer: 'Vaporera',
  mixer: 'Batidora de inmersión',
  fridge: 'Refrigerador o congelador',
  griddle: 'Comal',
  pan: 'Sartén',
} as const;
export const techniqueLabels = {
  baked: 'Horneado o gratinado',
  steamed: 'Al vapor',
  fried: 'Fritura',
  sauteed: 'Sofrito o salteado',
  marinated: 'Marinado',
  fermented: 'Fermentación',
  chilled: 'Refrigeración',
  blended: 'Licuado',
} as const;
export type Equipment = keyof typeof equipmentLabels;
export type Technique = keyof typeof techniqueLabels;

const equipmentRules: Record<Equipment, RegExp> = {
  oven: /\b(?:horno|hornea|gratina)\b/,
  blender: /\b(?:licua|licuadora|licuando)\b/,
  pressure: /\bolla de presion\b/,
  steamer: /\bvaporera\b/,
  mixer: /\bbatidora de inmersion\b/,
  fridge: /\b(?:refrigera|refrigerador|congelador)\b/,
  griddle: /\bcomal\b/,
  pan: /\bsarten\b/,
};
const techniqueRules: Record<Technique, RegExp> = {
  baked: equipmentRules.oven,
  steamed: /\bal vapor\b/,
  fried: /\b(?:frie|freir|frito|frita|fritura)\b/,
  sauteed: /\b(?:sofrie|sofria|saltea)\b/,
  marinated: /\bmarina\b/,
  fermented: /\b(?:fermenta|fermentar|fermentando)\b/,
  chilled: equipmentRules.fridge,
  blended: equipmentRules.blender,
};
function requiredSteps(dish: Pick<VeganDish, 'instructions'>) {
  return dish.instructions.map(step => step.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())
    // No clasificar alternativas opcionales ni guarniciones sugeridas como obligatorias.
    .filter(step => !/^\s*opcional\s*:/.test(step) && !/^\s*(sirve|acompana)\b/.test(step));
}
export function preparationEvidence(dish: Pick<VeganDish, 'instructions'>) {
  const steps = requiredSteps(dish);
  const equipment = (Object.keys(equipmentRules) as Equipment[]).filter(key => steps.some(step => equipmentRules[key].test(step)));
  const techniques = (Object.keys(techniqueRules) as Technique[]).filter(key => steps.some(step => techniqueRules[key].test(step)));
  return { equipment, techniques };
}
export function matchesPreparationEvidence(dish: Pick<VeganDish, 'instructions'>, excluded: Equipment[], technique: Technique | 'all') {
  const evidence = preparationEvidence(dish);
  return !excluded.some(key => evidence.equipment.includes(key)) &&
    (technique === 'all' || evidence.techniques.includes(technique));
}
