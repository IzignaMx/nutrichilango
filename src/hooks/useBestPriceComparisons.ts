import { documentedPromotions } from '@/data/promotionEvidence';
import { compareSameBasis, parsePackage } from '@/data/price-normalization.mjs';
import { useRefreshAt } from './useRefreshAt';
import { isVerifiedComparison, MAX_PRICE_AGE_DAYS } from '@/data/verified-price';
import { useMemo } from 'react';
import { Store, Product, OptimizedComparison } from '@/data/types';
import { ANIMAL_BASED_KEYWORDS, PLANT_BASED_KEYWORDS, INVALID_COMPARISON_PAIRS } from '@/data/constants';

export const useBestPriceComparisons = (stores: Store[], comparisonFilter: string = 'all', mode: 'verified' | 'historical' = 'verified') => {
  const now = Date.now();
  const { comparisons, nextExpiry } = useMemo(() => {
    let nextExpiry = Infinity;

    // Filtrar por tipo de comparación si se especifica
    let filteredStores = stores;
    if (comparisonFilter !== 'all') {
      filteredStores = stores.map(store => ({
        ...store,
        products: store.products.filter(product => 
          comparisonFilter === 'all' || product.comparisonType === comparisonFilter
        )
      })).filter(store => store.products.length > 0);
    }

    // Agrupar productos por categoría y tipo de comparación
    const productGroups: { [key: string]: Array<Product & { store: Store }> } = {};
    
    filteredStores.forEach(store => {
      store.products.forEach(product => {
        const key = JSON.stringify([product.category, product.comparisonType, product.traditional.name, product.plantBased.name, parsePackage(product.plantBased.unit)?.basis]);
        if (!productGroups[key]) {
          productGroups[key] = [];
        }
        productGroups[key].push({ ...product, store });
      });
    });

    // Función para verificar si un producto contiene ingredientes de origen animal
    const isAnimalBased = (productName: string): boolean => {
      const productLower = productName.toLowerCase();
      return ANIMAL_BASED_KEYWORDS.some(keyword => 
        productLower.includes(keyword.toLowerCase())
      );
    };

    // Función para verificar si un producto es plant-based
    const isPlantBased = (productName: string): boolean => {
      const productLower = productName.toLowerCase();
      return PLANT_BASED_KEYWORDS.some(keyword => 
        productLower.includes(keyword.toLowerCase())
      );
    };

    // Función simplificada para verificar si una comparación es válida
    const isValidComparison = (product: Product): boolean => {
      const traditionalName = product.traditional.name.toLowerCase();
      const plantBasedName = product.plantBased.name.toLowerCase();
      
      // Verificar pares específicos inválidos
      const isInvalidPair = INVALID_COMPARISON_PAIRS.some(([invalid1, invalid2]) => {
        return (traditionalName.includes(invalid1.toLowerCase()) && plantBasedName.includes(invalid2.toLowerCase())) ||
               (traditionalName.includes(invalid2.toLowerCase()) && plantBasedName.includes(invalid1.toLowerCase()));
      });
      
      if (isInvalidPair) {
        if (import.meta.env.DEV) console.log(`Comparación inválida detectada: ${product.traditional.name} vs ${product.plantBased.name}`);
        return false;
      }

      // Para comparaciones animal vs plant-based, verificar que efectivamente sea así
      if (product.comparisonType === 'animal-vs-commercial' || product.comparisonType === 'animal-vs-homemade') {
        // El producto tradicional debería ser de origen animal
        if (!isAnimalBased(traditionalName)) {
          // Si no contiene palabras clave de origen animal, pero tampoco es claramente plant-based, lo permitimos
          if (!isPlantBased(traditionalName)) {
            return true;
          } else {
            if (import.meta.env.DEV) console.log(`Producto tradicional es plant-based: ${product.traditional.name}`);
            return false;
          }
        }
      }

      // Para comparaciones comercial vs casero, ambos deberían ser plant-based
      if (product.comparisonType === 'commercial-vs-homemade') {
        // Verificamos que al menos uno sea claramente plant-based o casero
        if (!isPlantBased(traditionalName) && !isPlantBased(plantBasedName) && 
            !traditionalName.includes('comercial') && !plantBasedName.includes('casero')) {
          if (import.meta.env.DEV) console.log(`Comparación comercial vs casero sin productos plant-based claros: ${product.traditional.name} vs ${product.plantBased.name}`);
          // Permitimos la comparación si es comercial vs casero
          return true;
        }
      }

      return true;
    };

    // Crear comparaciones optimizadas
    const optimizedComparisons: OptimizedComparison[] = [];
    const processedProducts = new Set<string>();

    Object.values(productGroups).forEach(productVariants => {
      if (productVariants.length === 0) return;

      const validVariants = productVariants.filter(variant => {
        if (!isValidComparison(variant)) return false;
        const verified = isVerifiedComparison(variant, now);
        if (verified) {
          const oldest = Math.min(Date.parse(variant.traditional.lastUpdated!), Date.parse(variant.plantBased.lastUpdated!));
          // El límite de vigencia es inclusivo en ambos lados del par.
          nextExpiry = Math.min(nextExpiry, oldest + MAX_PRICE_AGE_DAYS * 86400000 + 1);
        }
        return verified === (mode === 'verified');
      });

      if (validVariants.length === 0) {
        return;
      }

      // Seleccionar el mejor producto del grupo
      let bestVariant = validVariants[0];

      if (mode === 'verified') validVariants.forEach(variant => {
        // Priorizar siempre el menor precio en plant-based
        const plantPrice = compareSameBasis(variant.plantBased, bestVariant.plantBased);
        const traditionalPrice = compareSameBasis(variant.traditional, bestVariant.traditional);
        if (plantPrice !== null && plantPrice < 0) {
          bestVariant = variant;
        }
        // Si los precios plant-based son iguales, priorizar el menor tradicional
        else if (plantPrice !== null && plantPrice === 0 &&
                 traditionalPrice !== null && traditionalPrice < 0) {
          bestVariant = variant;
        }
      });

      const comparisonKey = JSON.stringify([bestVariant.category, bestVariant.comparisonType, bestVariant.traditional.name, bestVariant.plantBased.name, parsePackage(bestVariant.plantBased.unit)?.basis]);
      
      if (!processedProducts.has(comparisonKey)) {
        const optimizedProduct: OptimizedComparison = {
          id: `optimized-${JSON.stringify([bestVariant.category, bestVariant.comparisonType, bestVariant.traditional.name, bestVariant.plantBased.name, parsePackage(bestVariant.plantBased.unit)?.basis])}`,
          category: bestVariant.category,
          traditional: bestVariant.traditional,
          plantBased: bestVariant.plantBased,
          priceDifferencePercent: bestVariant.priceDifferencePercent,
          availability: bestVariant.availability,
          comparisonType: bestVariant.comparisonType,
          storeName: bestVariant.store.name,
          storeLocation: bestVariant.store.location,
          hasPromotion: bestVariant.store.hasPromotion,
          promotionDetails: bestVariant.store.promotionDetails,
          promotionEvidence: documentedPromotions(bestVariant.store.promotionEvidence, [bestVariant.id]),
          bestTraditionalStore: bestVariant.store.name,
          bestPlantBasedStore: bestVariant.store.name
        };

        optimizedComparisons.push(optimizedProduct);
        processedProducts.add(comparisonKey);
      }
    });
    
    return { comparisons: optimizedComparisons, nextExpiry };
  }, [stores, comparisonFilter, mode, now]);
  useRefreshAt(nextExpiry);
  return comparisons;
};


