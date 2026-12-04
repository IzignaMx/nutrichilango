
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

import { DishCategory } from '@/data/dishes/types';
import { equipmentLabels, techniqueLabels, type Equipment, type Technique } from '@/data/dishes/preparationEvidence';
import { preparationLimits, portionBudgetLimits, type PreparationLimit, type PortionBudgetLimit } from '@/data/dishes/practicalFilters';
import { mainIngredientLabels, type MainIngredient } from '@/data/dishes/mainIngredient';

interface DishFiltersProps {
  excludedEquipment: Equipment[];
  onExcludedEquipmentChange: (value: Equipment[]) => void;
  technique: Technique | 'all';
  onTechniqueChange: (value: Technique | 'all') => void;
  timeLimit: PreparationLimit;
  onTimeLimitChange: (value: PreparationLimit) => void;
  budgetLimit: PortionBudgetLimit;
  onBudgetLimitChange: (value: PortionBudgetLimit) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedIngredient: MainIngredient | 'all';
  onIngredientChange: (ingredient: MainIngredient | 'all') => void;
  ingredientOptions: MainIngredient[];
  selectedCategory: DishCategory;
  onCategoryChange: (category: DishCategory) => void;
  selectedDifficulty: 'easy' | 'medium' | 'hard' | 'all';
  onDifficultyChange: (difficulty: 'easy' | 'medium' | 'hard' | 'all') => void;
  sortBy: 'price' | 'health' | 'prep-time';
  onSortChange: (sort: 'price' | 'health' | 'prep-time') => void;
  onResetCatalogFilters: () => void;
  totalResults: number;
}

const DishFilters: React.FC<DishFiltersProps> = ({
  excludedEquipment,
  onExcludedEquipmentChange,
  technique,
  onTechniqueChange,
  timeLimit,
  onTimeLimitChange,
  budgetLimit,
  onBudgetLimitChange,
  searchQuery,
  onSearchChange,
  selectedIngredient,
  onIngredientChange,
  ingredientOptions,
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  sortBy,
  onSortChange,
  onResetCatalogFilters,
  totalResults
}) => {
  const searchRef = React.useRef<HTMLInputElement>(null);

  return (
    <Card className="bg-white/90 backdrop-blur-sm overflow-hidden">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="space-y-2">
          <label htmlFor="dish-search" className="text-sm font-medium text-foreground">Buscar platillos o ingredientes</label>
          <div className="flex flex-wrap items-center gap-2">
            <input ref={searchRef} id="dish-search" type="search" value={searchQuery}
              onChange={event => onSearchChange(event.target.value)}
              placeholder="Ej. tacos, soya, lentejas"
              className="min-w-0 flex-1 rounded-md border bg-background p-2 text-sm focus-visible:ring-2 focus-visible:ring-ring" />
            {searchQuery && <button type="button" onClick={() => {
              onSearchChange('');
              searchRef.current?.focus();
            }} className="text-sm underline focus-visible:ring-2 focus-visible:ring-ring">Limpiar búsqueda</button>}
          </div>
          <p className="text-xs text-muted-foreground">Busca nombres de platillos e ingredientes de las recetas vegetales. El filtro de ingrediente principal es independiente.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="time-limit" className="text-sm font-medium text-foreground">Tiempo indicado máximo</label>
            <select id="time-limit" value={timeLimit} onChange={event => onTimeLimitChange(event.target.value as PreparationLimit)}
              aria-describedby="time-limit-help" className="w-full rounded-md border bg-background p-2 text-sm focus-visible:ring-2 focus-visible:ring-ring">
              <option value="all">Sin límite de tiempo</option>
              {preparationLimits.map(value => <option key={value} value={value}>Hasta {value} min</option>)}
            </select>
            <p id="time-limit-help" className="text-xs text-muted-foreground">Excluye recetas con esperas adicionales sin duración indicada. Tiempo declarado, no cronometrado.</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="budget-limit" className="text-sm font-medium text-foreground">Presupuesto estimado por porción</label>
            <select id="budget-limit" value={budgetLimit} onChange={event => onBudgetLimitChange(event.target.value as PortionBudgetLimit)}
              aria-describedby="budget-limit-help" className="w-full rounded-md border bg-background p-2 text-sm focus-visible:ring-2 focus-visible:ring-ring">
              <option value="all">Sin límite de presupuesto</option>
              {portionBudgetLimits.map(value => <option key={value} value={value}>Hasta ${value} MXN</option>)}
            </select>
            <p id="budget-limit-help" className="text-xs text-muted-foreground">Estimación histórica de la receta vegetal dividida entre sus porciones declaradas. No es cotización, compra de paquetes ni costo verificado actual.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <fieldset className="space-y-2 min-w-0">
            <legend className="text-sm font-medium text-foreground">Equipo que no tengo</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(Object.keys(equipmentLabels) as Equipment[]).map(key => (
                <label key={key} className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-primary" checked={excludedEquipment.includes(key)}
                    onChange={event => onExcludedEquipmentChange(event.target.checked ? [...excludedEquipment, key] : excludedEquipment.filter(value => value !== key))} />
                  {equipmentLabels[key]}
                </label>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Oculta recetas que mencionan ese equipo en pasos no opcionales. Si no se menciona, no garantiza que puedas preparar la receta sin él.</p>
          </fieldset>
          <div className="space-y-2">
            <label htmlFor="technique-select" className="text-sm font-medium text-foreground">Técnica de preparación mencionada</label>
            <select id="technique-select" value={technique} onChange={event => onTechniqueChange(event.target.value as Technique | 'all')}
              className="w-full rounded-md border bg-background p-2 text-sm focus-visible:ring-2 focus-visible:ring-ring">
              <option value="all">Todas las técnicas</option>
              {(Object.keys(techniqueLabels) as Technique[]).map(key => <option key={key} value={key}>{techniqueLabels[key]}</option>)}
            </select>
            <p className="text-xs text-muted-foreground">Una receta puede incluir varias técnicas. Consulta sus pasos completos.</p>
          </div>
        </div>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 flex-1">
            <div className="space-y-2">
              <label htmlFor="category-select" className="text-sm font-medium text-gray-700">
                Categoría
              </label>
              <Select value={selectedCategory} onValueChange={onCategoryChange}>
                <SelectTrigger id="category-select" className="w-full">
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  <SelectItem value="all">🍽️ Todas las categorías</SelectItem>
                  <SelectItem value="mexican">🌮 Platillos Mexicanos</SelectItem>
                  <SelectItem value="popular">⭐ Platillos Populares</SelectItem>
                  <SelectItem value="pastas">🍝 Pastas</SelectItem>
                  <SelectItem value="plato-fuerte">🍖 Plato Fuerte</SelectItem>
                  <SelectItem value="ensaladas">🥗 Ensaladas</SelectItem>
                  <SelectItem value="postres">🍰 Postres</SelectItem>
                  <SelectItem value="cremas">🥛 Cremas y Lácteos</SelectItem>
                  <SelectItem value="salsas">🌶️ Salsas y Aderezos</SelectItem>
                  <SelectItem value="aperitivos">🍿 Aperitivos</SelectItem>
                  <SelectItem value="bebidas">🥤 Bebidas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="ingredient-select" className="text-sm font-medium text-gray-700">
                Ingrediente principal
              </label>
              <Select value={selectedIngredient} onValueChange={onIngredientChange}>
                <SelectTrigger id="ingredient-select" className="w-full">
                  <SelectValue placeholder="Seleccionar ingrediente" />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  <SelectItem value="all">Todos los ingredientes</SelectItem>
                  {ingredientOptions.map(id => (
                    <SelectItem key={id} value={id}>{mainIngredientLabels[id]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="difficulty-select" className="text-sm font-medium text-gray-700">
                Dificultad
              </label>
              <Select value={selectedDifficulty} onValueChange={onDifficultyChange}>
                <SelectTrigger id="difficulty-select" className="w-full">
                  <SelectValue placeholder="Seleccionar dificultad" />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  <SelectItem value="all">🎯 Todas las dificultades</SelectItem>
                  <SelectItem value="easy">🟢 Fácil</SelectItem>
                  <SelectItem value="medium">🟡 Medio</SelectItem>
                  <SelectItem value="hard">🔴 Difícil</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="sort-select" className="text-sm font-medium text-gray-700">
                Ordenar por
              </label>
              <Select value={sortBy} onValueChange={onSortChange}>
                <SelectTrigger id="sort-select" className="w-full">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border shadow-lg z-50">
                  <SelectItem value="price">💰 Diferencia de precio</SelectItem>
                  <SelectItem value="health">❤️ Índice orientativo</SelectItem>
                  <SelectItem value="prep-time">⏱️ Tiempo indicado (sin esperas no cuantificadas)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-3">
            <button type="button" onClick={onResetCatalogFilters} className="text-sm underline focus-visible:ring-2 focus-visible:ring-ring">Restablecer filtros del catálogo</button>
            <Badge variant="secondary" role="status" className="text-xs sm:text-sm whitespace-nowrap">
              {totalResults} {totalResults === 1 ? 'platillo encontrado' : 'platillos encontrados'}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DishFilters;
