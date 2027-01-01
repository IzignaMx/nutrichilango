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
    { id: 'consuma-soya-1kg', name: 'Frijol de soya Ser Orgánico', priceMXN: 81, amount: 1000, unit: 'g', source: 'ConSuma Conciencia', url: 'https://consumaconciencia.com/producto/frijol-soya-500gr-agroecologico-granel-copia/', consultedOn: date, availability: 'unknown' },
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
  { recipeId: 'chickpea-egg-1', name: 'Harina de garbanzo', amount: 180, unit: 'g', offers: [
    {"id":"eden-chickpea-500","name":"Harina de garbanzo El Edén","priceMXN":47,"amount":500,"unit":"g","source":"El Edén","url":"https://eledenmx.com/productos/reposteria-y-panificacion/harina-de-garbanzo","consultedOn":"2026-11-29","availability":"listed"},
    {"id":"eden-chickpea-1000","name":"Harina de garbanzo El Edén","priceMXN":88,"amount":1000,"unit":"g","source":"El Edén","url":"https://eledenmx.com/productos/reposteria-y-panificacion/harina-de-garbanzo","consultedOn":"2026-11-29","availability":"listed"},
    {"id":"semilla-chickpea-250","name":"Harina de garbanzo a granel (selección 250 g)","priceMXN":30,"amount":250,"unit":"g","source":"Semilla Selecta (Condesa/Roma Norte, CDMX)","url":"https://semillaselecta.com/products/harina-de-garbanzo","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'chickpea-egg-1', name: 'Agua', amount: 480, unit: 'ml', offers: [
    { id: 'walmart-epura-5l', name: 'Agua purificada Epura', priceMXN: 23, amount: 5000, unit: 'ml', source: 'Walmart en línea', url: 'https://www.walmart.com.mx/ip/Agua-Epura-5-l/00750108680113', consultedOn: date, availability: 'listed' },
  ] },
  { recipeId: 'chickpea-egg-1', name: 'Levadura nutricional', amount: 24, unit: 'g', offers: [
    {"id":"graminea-nutritionyeast-50","name":"Levadura nutricional a granel (selección 50 g)","priceMXN":54.5,"amount":50,"unit":"g","source":"Gramínea","url":"https://graminea.mx/products/levadura-nutricional","consultedOn":"2026-11-29","availability":"listed"},
    {"id":"veganlabel-soiyah-70","name":"Levadura nutricional Soi-Yah","priceMXN":109,"amount":70,"unit":"g","source":"Vegan Label","url":"https://www.veganlabel.mx/products/levadura-nutricional-soi-yah-70-g","consultedOn":"2026-11-29","availability":"listed"},
    {"id":"deligreen-yeast-100","name":"Levadura nutricional Deligreen","priceMXN":248.6,"amount":100,"unit":"g","source":"Walmart Marketplace (Deligreen México)","url":"https://www.walmart.com.mx/ip/levadura-nutricional-100-g/00750303046052?classType=REGULAR","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'chickpea-egg-1', name: 'Sal marina', amount: 6, unit: 'g', offers: [
    {"id":"walmart-salsol-900","name":"Sal Sol sal de mar fina yodada fluorada","priceMXN":21,"amount":900,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/Sal-de-Mar-Sal-Sol-grano-fino-yodada-fluorada-900-g/00750303041212","consultedOn":"2026-11-28","availability":"listed"},
  ] },
  { recipeId: 'chickpea-egg-1', name: 'Cúrcuma en polvo', amount: 3, unit: 'g', offers: [
    {"id":"walmart-turmeric-80","name":"Cúrcuma Great Value molida","priceMXN":32,"amount":80,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/curcuma-great-value-molida-80-g/00750649500870?classType=REGULAR","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'chickpea-egg-1', name: 'Pimienta negra', amount: 1, unit: 'g', offers: [
    {"id":"walmart-pepper-65","name":"Pimienta negra Great Value molida","priceMXN":32,"amount":65,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/pimienta-negra-great-value-molida-65-g/00750179160132?classType=REGULAR","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Lentejas rojas', amount: 300, unit: 'g', offers: [
    {"id":"estado-lentejaroja-300","name":"Lenteja roja a granel (selección 300 g)","priceMXN":66,"amount":300,"unit":"g","source":"Estado Natural","url":"https://estadonatural.com.mx/products/lenteja-roja","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-nuggets-1', name: 'Lentejas rojas', amount: 200, unit: 'g', offers: [
    {"id":"estado-lentejaroja-200","name":"Lenteja roja a granel (selección 200 g)","priceMXN":44,"amount":200,"unit":"g","source":"Estado Natural","url":"https://estadonatural.com.mx/products/lenteja-roja","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Zanahoria', amount: 150, unit: 'g', offers: [
    {"id":"walmart-carrot-454","name":"Zanahoria selecta en charola","priceMXN":26.9,"amount":454,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/zanahoria-selecta-en-charola-454-g/00750302179900?classType=REGULAR","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Jitomate triturado', amount: 400, unit: 'g', offers: [
    {"id":"walmart-mutti-polpa-400","name":"Pulpa de tomate Mutti (triturado con sal)","priceMXN":75,"amount":400,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/pulpa-de-tomate-mutti-400-g/00000008004255","consultedOn":"2026-11-29","availability":"listed"},
    {"id":"walmart-cidacos-800","name":"Tomate triturado Cidacos extra","priceMXN":65,"amount":800,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/tomate-triturado-cidacos-extra-800-g/00841031314162?classType=REGULAR","consultedOn":"2026-11-29","availability":"unavailable"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Pasta de tomate', amount: 60, unit: 'g', offers: [
    {"id":"walmart-mutti-paste-130","name":"Pasta de tomate Mutti doble concentrado","priceMXN":74,"amount":130,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/pasta-de-tomate-mutti-doble-concentrado-130-g/00000008004253?classType=REGULAR","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Aceite de oliva', amount: 30, unit: 'ml', offers: [
    {"id":"walmart-gv-olive-250","name":"Aceite de oliva extra virgen Great Value","priceMXN":58,"amount":250,"unit":"ml","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/aceite-de-oliva-great-value-extra-virgen-250-ml/00750649501268","consultedOn":"2026-11-29","availability":"listed"},
    {"id":"walmart-gv-olive-1000","name":"Aceite de oliva Great Value amarillo","priceMXN":153,"amount":1000,"unit":"ml","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/aceite-de-oliva-great-value-amarillo-1-l/00750649501272","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Ajo', amount: 15, unit: 'g', offers: [
    {"id":"walmart-mrlucky-garlic-280","name":"Ajo pelado Mr. Lucky","priceMXN":86,"amount":280,"unit":"g","source":"Walmart en línea","url":"https://www.walmart.com.mx/ip/ajo-pelado-280-g/00079663107122?classType=REGULAR","consultedOn":"2026-11-29","availability":"listed"},
  ] },
  { recipeId: 'lentil-bolognese-1', name: 'Sal marina', amount: 8, unit: 'g', offers: [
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
