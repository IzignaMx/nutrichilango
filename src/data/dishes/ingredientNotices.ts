import type { Ingredient } from './types';

export const INGREDIENT_NOTICE_SOURCE = 'https://dof.gob.mx/normasOficiales/8150/seeco11_C/seeco11_C.html';

// Identificación de menciones explícitas del catálogo, no análisis de composición.
const groups = [
  ['Soya', /\b(?:soya|soja|tofu|tempeh)\b/],
  ['Trigo o gluten', /\b(?:trigo|gluten|seitan)\b/],
  ['Avena', /\bavena\b/],
  ['Nueces de árbol', /\b(?:almendras?|anacardos?|cashews?|nueces|nuez de la india|avellanas?|pistaches?)\b/],
  ['Cacahuate', /\bcacahuates?\b/],
  ['Ajonjolí', /\b(?:ajonjoli|sesamo)\b/],
  ['Mostaza', /\bmostaza\b/],
  ['Apio', /\bapio\b/],
] as const;

// Productos cuya fórmula, tipo de cereal, aditivos o subingredientes no constan.
const reviewPattern = /\b(?:caldo|queso|crema vegetal|leche vegetal|yogurt|harina|pan|pasta|espagueti|fettuccine|galletas|tortillas?|masa madre|salsa|adobados|chocolate|vinagre|vino|pasas|prob[ií]oticos|rejuvelac|proteina|aceite vegetal|manteca vegetal|mezcla|especias|mostaza|achiote en pasta|polvo para hornear|aquafaba|mayonesa|extracto|aceitunas|alcaparras)\b/;

export function recipeIngredientNotices(ingredients: readonly Pick<Ingredient, 'name'>[]) {
  const normalized = ingredients.map(({ name }) => ({ name, key: name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() }));
  const mentions = groups.flatMap(([group, pattern]) => {
    const names = normalized.filter(i => pattern.test(i.key)).map(i => i.name);
    return names.length ? [{ group, ingredients: [...new Set(names)] }] : [];
  });
  const review = [...new Set(normalized.filter(i => reviewPattern.test(i.key)).map(i => i.name))];
  return { mentions, review };
}

export function formatIngredientNotices(ingredients: readonly Pick<Ingredient, 'name'>[]) {
  const { mentions, review } = recipeIngredientNotices(ingredients);
  return [
    ...mentions.map(m => m.group + ': ' + m.ingredients.join(', ')),
    ...(mentions.length ? [] : ['Sin coincidencias explícitas en los grupos revisados.']),
    ...(review.length ? ['Revisa composición y etiqueta de: ' + review.join('; ') + '.'] : []),
    'No garantiza ausencia de alérgenos ni aptitud para alergias o celiaquía. Revisión parcial de nombres de ingredientes, sin verificar marcas, cantidades de sulfitos, trazas, contaminación cruzada, ingredientes opcionales ni acompañamientos.',
    'También pueden existir reacciones a otros alimentos no enumerados. Comprueba todas las etiquetas y subingredientes, utensilios y superficies. La NOM-051 incluye avena entre los cereales que se deben declarar; ajonjolí, mostaza y apio se señalan como menciones adicionales, no como lista completa de la norma.',
  ];
}
