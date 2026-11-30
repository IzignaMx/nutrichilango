import type { MainIngredient } from './mainIngredient';
import type { PortionBudgetLimit } from './practicalFilters';
import type { Equipment } from './preparationEvidence';

type StarterGoalId = 'frijoles' | 'tacos' | 'economicas' | 'sin-horno';
interface StarterGoal {
  id: StarterGoalId;
  title: string;
  description: string;
  search: string;
  ingredient: MainIngredient | 'all';
  budget: PortionBudgetLimit;
  excludedEquipment: Equipment[];
}

export const starterGoals: readonly StarterGoal[] = [
  { id: 'frijoles', title: 'Cocinar con frijoles', description: 'Explora recetas cuyo ingrediente principal son los frijoles, como tamales y hamburguesas caseras.', search: '', ingredient: 'frijoles', budget: 'all', excludedEquipment: [] },
  { id: 'tacos', title: 'Probar tacos vegetales', description: 'Busca tacos al pastor, carnitas o barbacoa con ingredientes de origen vegetal.', search: 'tacos', ingredient: 'all', budget: 'all', excludedEquipment: [] },
  { id: 'economicas', title: 'Comidas con presupuesto ajustado', description: 'Explora estimaciones históricas de hasta $20 MXN por porción. No son cotizaciones actuales ni el importe de una compra completa.', search: '', ingredient: 'all', budget: '20', excludedEquipment: [] },
  { id: 'sin-horno', title: 'Cocinar sin horno', description: 'Oculta recetas que mencionan horno en sus pasos no opcionales. Lee la preparación completa: la ausencia de mención no garantiza que no se necesite.', search: '', ingredient: 'all', budget: 'all', excludedEquipment: ['oven'] },
];

export function starterGoalPath(id: StarterGoalId) {
  return '/dishes-comparison?objetivo=' + id;
}

export function getStarterGoal(params: URLSearchParams) {
  const values = params.getAll('objetivo');
  return values.length === 1 ? starterGoals.find(goal => goal.id === values[0]) : undefined;
}
