
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ChefHat, BarChart3 } from 'lucide-react';
import ProductSection from './ProductSection';
import PromotionNotice from './PromotionNotice';
import EconomicOptions from './EconomicOptions';
import { isVerifiedComparison } from '@/data/verified-price';
import { economicGroup } from '@/data/prices/economicOffers';
import { recipeCostEvidence } from '@/data/prices/recipeCostEvidence';
import ComparisonAnalysis from './ComparisonAnalysis';
import NutritionComparisonChart from '../NutritionComparisonChart';
import { OptimizedComparison, Recipe } from '@/data/types';

interface ComparisonCardProps {
  product: OptimizedComparison;
  onRecipeClick: (recipe: Recipe) => void;
  expandedNutrition: string | null;
  onToggleNutrition: (productId: string) => void;
}

const getCategoryColor = (category: string) => {
  const colors = {
    proteins: 'bg-red-50 text-red-700 border border-red-200',
    dairy: 'bg-blue-50 text-blue-700 border border-blue-200',
    eggs: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    snacks: 'bg-purple-50 text-purple-700 border border-purple-200',
    pantry: 'bg-brand-primary-lighter text-brand-primary border border-brand-primary/20',
    'prepared-dishes': 'bg-orange-50 text-orange-700 border border-orange-200'
  };
  return colors[category as keyof typeof colors] || 'bg-muted text-muted-foreground border border-border';
};

const getCategoryName = (category: string) => {
  const names = {
    proteins: 'Proteínas',
    dairy: 'Lácteos',
    eggs: 'Huevos',
    snacks: 'Snacks',
    pantry: 'Despensa',
    'prepared-dishes': 'Platillos Preparados'
  };
  return names[category as keyof typeof names] || category;
};

const getComparisonTypeColor = (type: string) => {
  const colors = {
    'animal-vs-commercial': 'bg-orange-50 text-orange-700 border border-orange-200',
    'animal-vs-homemade': 'bg-brand-primary-lighter text-brand-primary border border-brand-primary/20',
    'commercial-vs-homemade': 'bg-blue-50 text-blue-700 border border-blue-200'
  };
  return colors[type as keyof typeof colors] || 'bg-muted text-muted-foreground border border-border';
};

const getComparisonTypeName = (type: string) => {
  const names = {
    'animal-vs-commercial': 'Animal vs Comercial',
    'animal-vs-homemade': 'Animal vs Casero',
    'commercial-vs-homemade': 'Comercial vs Casero',
    'commercial-vs-commercial': 'Comercial vs Comercial'
  };
  return names[type as keyof typeof names] || type;
};

const ComparisonCard: React.FC<ComparisonCardProps> = ({
  product,
  onRecipeClick,
  expandedNutrition,
  onToggleNutrition
}) => {
  const verified = isVerifiedComparison(product);
  const group = verified ? null : economicGroup(product);
  const homemade = product.comparisonType === 'animal-vs-homemade' || product.comparisonType === 'commercial-vs-homemade';
  const recipe = product.plantBased.recipe;
  const cost = homemade && recipe ? recipeCostEvidence(recipe) : null;
  const money = (value: number) => '$' + new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' MXN';

  const historicalComparison = (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ProductSection
            product={product.traditional}
            title={product.comparisonType.includes('commercial-vs') ? 'Producto Comercial' : 'Producto Tradicional'}
            priceColor="text-brand-success"
          />
          
          <ProductSection
            product={product.plantBased}
            title="Alternativa Plant-Based"
            priceColor="text-blue-600"
            onRecipeClick={homemade ? undefined : onRecipeClick}
          />

          <ComparisonAnalysis
            priceDifferencePercent={product.priceDifferencePercent}
            traditionalPrice={product.traditional.price}
            plantBasedPrice={product.plantBased.price}
          />
        </div>
  );

  return (
    <Card className="shadow-lg border bg-card/95 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:bg-card focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
      <CardHeader className="pb-3">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2 text-card-foreground">
              {product.traditional.name} vs {product.plantBased.name}
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-1" aria-hidden="true" />
                <span className="font-medium">{group ? "Ofertas en línea · consulta de referencia" : product.storeName}</span>
              </div>

              {!product.plantBased.isCommercial && (
                <Badge variant="outline" className="text-purple-700 border-purple-200 bg-purple-50">
                  <ChefHat className="w-3 h-3 mr-1" aria-hidden="true" />
                  Casero
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getCategoryColor(product.category)}>
              {getCategoryName(product.category)}
            </Badge>
            <Badge className={getComparisonTypeColor(product.comparisonType)}>
              {getComparisonTypeName(product.comparisonType)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!verified && <p className="mb-3 text-sm font-medium text-amber-800">Referencia histórica o estimada. No acredita precio ni disponibilidad vigente.</p>}
        {group && <EconomicOptions group={group} />}
        {group ? (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-medium">Ver comparación histórica de {product.storeName}</summary>
            {historicalComparison}
          </details>
        ) : homemade ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ProductSection product={product.traditional}
                title={product.comparisonType === 'commercial-vs-homemade' ? 'Producto Comercial' : 'Producto Tradicional'}
                priceColor="text-brand-success" />
              <section className="rounded-lg border p-4 space-y-3" aria-label="Preparación casera">
                <h4 className="font-semibold">Preparación casera</h4>
                <h3 className="font-bold text-card-foreground">{product.plantBased.name}</h3>
                {cost ? <>
                  <p className="text-xs text-muted-foreground">Selección por menor costo unitario observado:</p>
                  <p className="font-medium">{cost.complete ? 'Subtotal de ingredientes documentados' : 'Subtotal parcial de ingredientes documentados'}: {money(cost.subtotal)}</p>
                  <p className="text-sm">{cost.complete ? 'Desembolso por paquetes' : 'Desembolso parcial por paquetes'}: {money(cost.basketCost)}</p>
                  {cost.lowerOutlay && <div className="border-t pt-2 space-y-1">
                    <p className="font-medium">{cost.complete ? 'Otra selección con menor desembolso' : 'Otra selección con menor desembolso parcial'}: {money(cost.lowerOutlay.basketCost)}</p>
                    <p className="text-sm">{cost.complete ? 'Costo proporcional alternativo' : 'Costo proporcional parcial alternativo'}: {money(cost.lowerOutlay.subtotal)}</p>
                  </div>}
                </> : <p className="text-sm text-muted-foreground">Sin referencias directas para los ingredientes de esta receta.</p>}
                <p className="text-xs text-muted-foreground">Rendimiento final sin verificar. No se calcula ahorro ni costo por kilo frente al producto comercial; tampoco se incluyen preparación, energía o envío.</p>
                {recipe && <Button variant="outline" size="sm" onClick={() => onRecipeClick(recipe)}>Ver Receta y Preparación</Button>}
              </section>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium">Ver importes históricos no equivalentes</summary>
              <p className="text-xs text-muted-foreground my-2">Diferencia aritmética de registros históricos, no ahorro comprobado. Los costos caseros y su rendimiento no están verificados.</p>
              {historicalComparison}
            </details>
          </>
        ) : historicalComparison}

        {!group && product.promotionEvidence?.map(promotion => <PromotionNotice key={promotion.id} promotion={promotion} />)}

        {(product.traditional.nutritionInfo && product.plantBased.nutritionInfo) && (
          <div className="mt-6 border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-700 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Comparación Nutricional
              </h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onToggleNutrition(product.id)}
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                {expandedNutrition === product.id ? 'Ocultar' : 'Ver'} Análisis Nutricional
              </Button>
            </div>
            
            {expandedNutrition === product.id && (
              <NutritionComparisonChart product={product} />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ComparisonCard;


