import type { Recipe } from '@/data/types';

export interface IngredientOffer {
  id: string;
  name: string;
  priceMXN: number;
  amount: number;
  unit: 'g' | 'ml' | 'pieza';
  source: string;
  url: string;
  consultedOn: string;
  availability: 'listed' | 'unknown' | 'unavailable';
}

interface IngredientMatch {
  recipeId: string;
  name: string;
  amount: number;
  unit: string;
  offers: readonly IngredientOffer[];
}

const date = '2026-11-28';
export const recipeIngredientMatches: readonly IngredientMatch[] = [
  { recipeId: 'homemade-tofu-1', name: 'Frijol de soya seco', amount: 200, unit: 'g', offers: [
    { id: 'clickabasto-soya-1kg', name: 'Frijol de soya Click Abasto', priceMXN: 43.2, amount: 1000, unit: 'g', source: 'Click Abasto', url: 'https://clickabasto.com/products/frijol-soya-por-1-kg', consultedOn: date, availability: 'listed' },
    { id: 'consuma-soya-1kg', name: 'Frijol de soya Ser Orgánico', priceMXN: 81, amount: 1000, unit: 'g', source: 'ConSuma Conciencia', url: 'https://consumaconciencia.com/producto/frijol-soya-500gr-agroecologico-granel-copia/', consultedOn: date, availability: 'listed' },
  ] },
  { recipeId: 'homemade-tofu-1', name: 'Agua', amount: 1500, unit: 'ml', offers: [
    { id: 'walmart-epura-5l', name: 'Agua purificada Epura', priceMXN: 23, amount: 5000, unit: 'ml', source: 'Walmart en línea', url: 'https://www.walmart.com.mx/ip/Agua-Epura-5-l/00750108680113', consultedOn: date, availability: 'listed' },
  ] },
  { recipeId: 'homemade-tofu-1', name: 'Vinagre blanco o limón', amount: 60, unit: 'ml', offers: [
    { id: 'walmart-cj-vinegar-1l', name: 'Vinagre blanco Clemente Jacques', priceMXN: 16, amount: 1000, unit: 'ml', source: 'Walmart en línea', url: 'https://kiosco.www.walmart.com.mx/ip/vinagre-blanco-clemente-jacques-de-alcohol-de-cana-1-l/00750105247501?classType=REGULAR', consultedOn: date, availability: 'listed' },
    { id: 'walmart-gv-vinegar-1l', name: 'Vinagre blanco Great Value', priceMXN: 13.5, amount: 1000, unit: 'ml', source: 'Walmart en línea', url: 'https://www.walmart.com.mx/ip/vinagre-blanco-great-value-de-cana-1-l/00750649500817', consultedOn: date, availability: 'unavailable' },
  ] },
  { recipeId: 'homemade-tofu-1', name: 'Sal', amount: 5, unit: 'g', offers: [
    { id: 'walmart-lafina-salt-1100', name: 'Sal yodada La Fina', priceMXN: 30, amount: 1100, unit: 'g', source: 'Walmart en línea', url: 'https://www.walmart.com.mx/ip/sal-yodada-la-fina-fluorurada-natural-1-1-kg/00003458709158?classType=REGULAR', consultedOn: date, availability: 'listed' },
  ] },
  { recipeId: 'almond-milk-1', name: 'Almendras crudas', amount: 200, unit: 'g', offers: [
    {"id":"clickabasto-almond-250","name":"Almendra cruda pelada","priceMXN":62.5,"amount":250,"unit":"g","source":"Click Abasto","url":"https://clickabasto.com/collections/despensa/products/almendra-pelada-250-g","consultedOn":"2026-11-28","availability":"listed"},
    {"id":"walmart-lamerced-almond-180","name":"La Merced almendra natural sin tostar","priceMXN":75,"amount":180,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/Almendras-La-Merced-naturales-sin-tostar-180-g/00750104720129","consultedOn":"2026-11-28","availability":"listed"},
  ] },
  { recipeId: 'almond-milk-1', name: 'Vainilla natural', amount: 5, unit: 'ml', offers: [
    {"id":"walmart-murralh-125","name":"Murralh extracto natural de vainilla","priceMXN":170,"amount":125,"unit":"ml","source":"Walmart Marketplace (Productores de Vainilla de Cachiki)","url":"https://www.walmart.com.mx/ip/extracto-de-vainilla-100-natural-vainilla-murralh-125-ml/00750032627711?classType=REGULAR","consultedOn":"2026-11-28","availability":"listed"},
    {"id":"walmart-murralh-250","name":"Murralh extracto natural de vainilla","priceMXN":295,"amount":250,"unit":"ml","source":"Walmart Marketplace (Productores de Vainilla de Cachiki)","url":"https://www.walmart.com.mx/ip/extracto-natural-de-vainilla-de-papantla-250-ml-vainilla-murralh/00750032627712?classType=REGULAR","consultedOn":"2026-11-28","availability":"listed"},
    {"id":"walmart-demipueblo-100","name":"De Mi Pueblo extracto de vainilla","priceMXN":81,"amount":100,"unit":"ml","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/extracto-de-vainilla-de-mi-pueblo-100-ml/00750302025771","consultedOn":"2026-11-28","availability":"unavailable"},
    {"id":"zoco-zanilli-60","name":"Zanilli extracto natural de vainilla","priceMXN":109,"amount":60,"unit":"ml","source":"Zoco Fresh (Roma Norte, CDMX)","url":"https://www.zocofresh.com.mx/shop/7503011472338-extracto-natural-de-vainilla-60-ml-zanilli-5109","consultedOn":"2026-11-28","availability":"unknown"},
  ] },
  { recipeId: 'almond-milk-1', name: 'Sal marina', amount: 2, unit: 'g', offers: [
    {"id":"walmart-salsol-900","name":"Sal Sol sal de mar fina yodada fluorada","priceMXN":21,"amount":900,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/Sal-de-Mar-Sal-Sol-grano-fino-yodada-fluorada-900-g/00750303041212","consultedOn":"2026-11-28","availability":"listed"},
  ] },
];

type IngredientRow = {
  ingredient: Recipe['ingredients'][number];
  offer: IngredientOffer | undefined;
  proportionalCost: number | null;
};

function summarizeRows(rows: IngredientRow[]) {
  const subtotal = rows.reduce((sum, row) => sum + (row.proportionalCost ?? 0), 0);
  const requirements = new Map<string, { offer: IngredientOffer; amount: number }>();
  for (const row of rows) {
    if (!row.offer) continue;
    const previous = requirements.get(row.offer.id);
    requirements.set(row.offer.id, { offer: row.offer, amount: (previous?.amount ?? 0) + row.ingredient.amount });
  }
  const purchases = [...requirements.values()].map(({ offer, amount }) => ({
    offer, packages: Math.ceil(amount / offer.amount),
  }));
  const basketCost = purchases.reduce((sum, { offer, packages }) => sum + packages * offer.priceMXN, 0);
  return { rows, subtotal, purchases, basketCost };
}

export function recipeCostEvidence(recipe: Pick<Recipe, 'id' | 'ingredients'>, matches = recipeIngredientMatches) {
  const byUnit = (a: IngredientOffer, b: IngredientOffer) =>
    a.priceMXN / a.amount - b.priceMXN / b.amount || a.priceMXN - b.priceMXN || a.id.localeCompare(b.id);
  const selections = recipe.ingredients.map(ingredient => {
    const match = matches.find(item => item.recipeId === recipe.id && item.name === ingredient.name && item.amount === ingredient.amount && item.unit === ingredient.unit);
    const candidates = (match?.offers ?? []).filter(offer => offer.availability === 'listed' &&
      offer.unit === ingredient.unit && Number.isFinite(offer.priceMXN) && offer.priceMXN > 0 &&
      Number.isFinite(offer.amount) && offer.amount > 0 && Number.isFinite(ingredient.amount) && ingredient.amount > 0);
    const row = (offer: IngredientOffer | undefined): IngredientRow => ({
      ingredient, offer, proportionalCost: offer ? ingredient.amount * offer.priceMXN / offer.amount : null,
    });
    const unitOffer = [...candidates].sort(byUnit)[0];
    const packageCost = (offer: IngredientOffer) => Math.ceil(ingredient.amount / offer.amount) * offer.priceMXN;
    const outlayOffer = [...candidates].sort((a, b) => packageCost(a) - packageCost(b) || byUnit(a, b))[0];
    return { unit: row(unitOffer), outlay: row(outlayOffer) };
  });
  const unit = summarizeRows(selections.map(selection => selection.unit));
  const matched = unit.rows.filter(row => row.offer !== undefined).length;
  if (matched === 0) return null;
  const alternative = summarizeRows(selections.map(selection => selection.outlay));
  // Selecting packages independently can miss savings from sharing packages across rows.
  // Only show the alternative when its grouped basket actually costs less.
  const lowerOutlay = alternative.basketCost < unit.basketCost ? alternative : null;
  return { ...unit, matched, complete: matched === unit.rows.length, lowerOutlay };
}
