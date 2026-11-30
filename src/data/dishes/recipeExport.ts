import { formatScaledAmount, scaleRecipe } from './scaleRecipe';
import { formatIngredientNotices, INGREDIENT_NOTICE_SOURCE } from './ingredientNotices';
import type { VeganDish } from './types';

import { buildRecipeLink, RECIPE_CATALOG_URL } from './recipeLink';
export { RECIPE_CATALOG_URL } from './recipeLink';

export function formatRecipeExport(recipe: VeganDish, servings: number, shareKey?: string): string | null {
  const scaled = scaleRecipe(recipe, servings);
  if (!scaled) return null;
  const recipeUrl = shareKey ? buildRecipeLink(shareKey, servings) : null;
  const money = (amount: number) => '$' + amount.toFixed(2) + ' MXN';
  return [
    recipe.name,
    'NutriChilango | Receta vegetal',
    servings + ' porciones (' + recipe.servings + ' porciones originales)',
    'Tiempo indicado original: ' + recipe.prepTime,
    recipe.description,
    '',
    'Ingredientes',
    ...scaled.ingredients.map(i => '- ' + i.name + ': ' + formatScaledAmount(i.amount) + ' ' + i.unit + ' | ' + money(i.totalCost) + ' | Lugar declarado: ' + i.source),
    '',
    'Estimación original del platillo: ' + money(recipe.estimatedPrice),
    'Estimación proporcional del platillo: ' + money(scaled.estimatedPrice),
    'Subtotal de ingredientes: ' + money(scaled.totalIngredientCost),
    'Subtotal de ingredientes por porción: ' + money(scaled.costPerServing),
    'Importes históricos orientativos, no cotizaciones actuales ni desembolso por paquetes completos. Los lugares declarados no acreditan precios ni disponibilidad.',
    'El ajuste es proporcional, no un rendimiento medido. Revisa fracciones, cantidades, utensilios y tiempos. Los importes visibles se redondean a centavos; el subtotal usa importes sin redondear.',
    '',
    'Alérgenos: revisión parcial de ingredientes',
    ...formatIngredientNotices(recipe.ingredients),
    'Referencia de etiquetado: ' + INGREDIENT_NOTICE_SOURCE,
    '',
    'Pasos originales para ' + recipe.servings + ' porciones',
    ...recipe.instructions.map((step, i) => (i + 1) + '. ' + step),
    '',
    'Información nutricional orientativa por porción (original, sin trazabilidad individual publicada)',
    'Energía: ' + recipe.nutritionInfo.calories + ' kcal | Proteína: ' + recipe.nutritionInfo.protein + ' g | Carbohidratos: ' + recipe.nutritionInfo.carbs + ' g | Grasas: ' + recipe.nutritionInfo.fat + ' g',
    '',
    ...(recipeUrl ? ['Enlace de receta: ' + recipeUrl] : []),
    'Catálogo de recetas: ' + RECIPE_CATALOG_URL,
  ].join('\n');
}

// Mantiene juntos los pasos y el cierre de la ficha para evitar una página
// con un solo paso al final. No altera el texto compartible.
export function splitRecipePrintSections(text: string) {
  const [title, ...lines] = text.split('\n');
  const start = lines.findIndex(line => line.startsWith('Pasos originales para '));
  return {
    title,
    beforeSteps: start < 0 ? lines : lines.slice(0, start),
    stepsAndFooter: start < 0 ? [] : lines.slice(start),
  };
}
