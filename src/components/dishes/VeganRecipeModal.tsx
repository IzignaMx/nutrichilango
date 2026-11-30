
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Users, ChefHat, DollarSign } from 'lucide-react';
import { scaleRecipe, formatScaledAmount, MAX_RECIPE_SERVINGS } from '@/data/dishes/scaleRecipe';
import { Button } from '@/components/ui/button';
import { formatIngredientNotices, INGREDIENT_NOTICE_SOURCE } from '@/data/dishes/ingredientNotices';
import { buildRecipeLink } from '@/data/dishes/recipeLink';
import { formatRecipeExport } from '@/data/dishes/recipeExport';
import { VeganDish } from '@/data/dishes/types';

interface VeganRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe: VeganDish;
  shareKey?: string;
  initialServings?: number;
  returnFocusId?: string;
}

const RecipeDialog: React.FC<VeganRecipeModalProps> = ({ isOpen, onClose, recipe, shareKey, initialServings, returnFocusId }) => {
  const [servings, setServings] = useState(initialServings ?? recipe.servings);
  const scaled = scaleRecipe(recipe, servings);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [manualCopy, setManualCopy] = useState<'recipe' | 'link' | null>(null);
  const recipeUrl = shareKey ? buildRecipeLink(shareKey, servings) : null;
  const exportText = formatRecipeExport(recipe, servings, shareKey);

  const copyRecipe = async (kind: 'recipe' | 'link') => {
    const value = kind === 'recipe' ? exportText : recipeUrl;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setManualCopy(null);
      setExportStatus(kind === 'recipe' ? 'Ficha copiada. Puedes pegarla en un mensaje.' : 'Enlace de receta copiado.');
    } catch {
      setManualCopy(kind);
      setExportStatus('No se pudo copiar automáticamente. Selecciona y copia el texto mostrado.');
    }
  };
  const downloadRecipe = async () => {
    if (!exportText || exporting) return;
    setExporting(true);
    setExportStatus('Preparando el PDF…');
    try {
      const { createRecipePDFBlob } = await import('./recipe-pdf');
      const blob = await createRecipePDFBlob(exportText, recipeUrl);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receta-nutrichilango-${servings}-porciones.pdf`;
      document.body.appendChild(link);
      try { link.click(); } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setExportStatus('PDF preparado. Consulta las descargas del navegador para abrirlo o imprimirlo.');
    } catch {
      setExportStatus('No se pudo preparar el PDF. Intenta nuevamente o copia la ficha.');
    } finally {
      setExporting(false);
    }
  };
  const totalIngredientCost = scaled?.totalIngredientCost ?? recipe.ingredients.reduce((sum, ingredient) => sum + ingredient.totalCost, 0);
  const costPerServing = scaled?.costPerServing ?? totalIngredientCost / recipe.servings;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" onCloseAutoFocus={returnFocusId ? event => {
        const target = document.getElementById(returnFocusId);
        if (target) { event.preventDefault(); target.focus(); }
      } : undefined}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground flex items-center">
            <ChefHat className="w-6 h-6 mr-2 text-brand-primary" />
            {recipe.name} - Receta Plant-Based
          </DialogTitle>
            <DialogDescription>Los costos son estimaciones de referencia, no cotizaciones actuales de tiendas.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Recipe Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Tiempo</p>
                <p className="font-medium">{recipe.prepTime}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Porciones</p>
                <select aria-label="Porciones de la receta" value={servings} disabled={!scaled}
                  onChange={event => { setServings(Number(event.target.value)); setExportStatus(''); }}
                  className="rounded-md border bg-background p-2 text-sm focus-visible:ring-2 focus-visible:ring-ring">
                  {Array.from({ length: MAX_RECIPE_SERVINGS }, (_, i) => i + 1).map(value => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Subtotal de ingredientes</p>
                <p className="font-medium">${totalIngredientCost.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={
                recipe.difficulty === 'easy' ? 'bg-brand-primary-lighter text-brand-primary' :
                recipe.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }>
                {recipe.difficulty === 'easy' ? 'Fácil' : 
                 recipe.difficulty === 'medium' ? 'Medio' : 'Difícil'}
              </Badge>
            </div>
          </div>

          <p className="text-gray-700 leading-relaxed">{recipe.description}</p>
          <p className="text-sm text-muted-foreground">
            Receta original: {recipe.servings} porciones. El ajuste es proporcional y orientativo, no un rendimiento medido.
            Las cantidades pueden ser fraccionarias (incluidas piezas); revisa su redondeo práctico. Cada importe visible se redondea a centavos; el subtotal utiliza los importes sin redondear. Los pasos, tiempos y valores nutricionales por porción permanecen como en la receta original. Ajusta utensilios y tiempos al preparar.
          </p>
          {servings !== recipe.servings && <button type="button" className="text-sm underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => { setServings(recipe.servings); setExportStatus(''); }}>Restablecer porciones originales</button>}
          <p className="text-sm text-muted-foreground">
            Estimación del platillo en el comparador: ${recipe.estimatedPrice.toFixed(2)} MXN.
            {servings !== recipe.servings && scaled && <> Estimación proporcional del platillo: ${scaled.estimatedPrice.toFixed(2)} MXN.{' '}</>}
            El subtotal de ingredientes listados es ${totalIngredientCost.toFixed(2)} MXN.
            Estos importes pueden diferir; la diferencia no está desglosada en el catálogo. No incluyen el desembolso por paquetes completos.
          </p>

          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" disabled={!exportText || exporting} onClick={downloadRecipe}>
                {exporting ? 'Preparando PDF…' : 'Descargar PDF para imprimir'}
              </Button>
              <Button type="button" variant="outline" disabled={!exportText} onClick={() => copyRecipe('recipe')}>Copiar ficha de receta</Button>
              {recipeUrl && <Button type="button" variant="outline" onClick={() => copyRecipe('link')}>Copiar enlace de receta</Button>}
            </div>
            <p role="status" className="text-sm text-muted-foreground">{exportStatus}</p>
            {recipeUrl && <p className="text-sm text-muted-foreground">El enlace contiene únicamente la receta y las porciones elegidas, no tu lista de despensa.</p>}
            {manualCopy && (manualCopy === 'recipe' ? exportText : recipeUrl) && <label className="block text-sm">
              {manualCopy === 'recipe' ? 'Ficha para copiar manualmente' : 'Enlace para copiar manualmente'}
              <textarea readOnly value={(manualCopy === 'recipe' ? exportText : recipeUrl) ?? ''} rows={8} className="mt-1 w-full rounded-md border bg-background p-2" />
            </label>}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Alérgenos: revisión parcial de ingredientes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-foreground">
              <ul className="list-disc space-y-2 pl-5">
                {formatIngredientNotices(recipe.ingredients).map(notice => <li key={notice}>{notice}</li>)}
              </ul>
              <a className="underline text-brand-primary" href={INGREDIENT_NOTICE_SOURCE} target="_blank" rel="noopener noreferrer">Referencia de etiquetado: NOM-051 (DOF, nueva ventana)</a>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Ingredients */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ingredientes</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Subtotal de ingredientes por porción: <span className="font-medium text-brand-success">${costPerServing.toFixed(2)}</span>
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(scaled?.ingredients ?? recipe.ingredients).map((ingredient, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{ingredient.name}</p>
                        <p className="text-sm text-gray-600">
                          {formatScaledAmount(ingredient.amount)} {ingredient.unit}
                        </p>
                        <p className="text-xs text-gray-500">{ingredient.source}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-brand-success">${ingredient.totalCost.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">${ingredient.pricePerUnit.toFixed(2)}/{ingredient.unit}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Instrucciones</CardTitle>
                {servings !== recipe.servings && <p className="text-sm text-muted-foreground">Pasos originales para {recipe.servings} porciones. Revisa cantidades y duración indicadas antes de cocinar.</p>}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recipe.instructions.map((instruction, index) => (
                    <div key={index} className="flex space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-brand-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <p className="text-gray-700 leading-relaxed">{instruction}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Nutritional Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Información nutricional orientativa (por porción)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-800">{recipe.nutritionInfo.calories}</p>
                  <p className="text-sm text-gray-600">Calorías</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-800">{recipe.nutritionInfo.protein}g</p>
                  <p className="text-sm text-gray-600">Proteína</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-800">{recipe.nutritionInfo.carbs}g</p>
                  <p className="text-sm text-gray-600">Carbohidratos</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-800">{recipe.nutritionInfo.fat}g</p>
                  <p className="text-sm text-gray-600">Grasas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const VeganRecipeModal: React.FC<VeganRecipeModalProps> = props => props.isOpen ? <RecipeDialog key={props.recipe.name} {...props} /> : null;

export default VeganRecipeModal;
