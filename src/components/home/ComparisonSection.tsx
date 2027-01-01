
import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import OptimizedComparisonTable from '@/components/OptimizedComparisonTable';
import { useBestPriceComparisons } from '@/hooks/useBestPriceComparisons';
import SearchAndFilters from '@/components/SearchAndFilters';
import { Store } from '@/data';
import { siteMetadata } from '@/data/metadata';
import { formatPriceObservationDate } from '@/data/price-observation-date';

interface ComparisonSectionProps {
  filteredData: Store[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: string;
  setSortBy: (sortBy: string) => void;
  comparisonFilter: string;
  setComparisonFilter: (filter: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  onResetFilters: () => void;
  isLoading: boolean;
}

const ComparisonSection: React.FC<ComparisonSectionProps> = ({
  filteredData,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  comparisonFilter,
  setComparisonFilter,
  selectedCategory,
  setSelectedCategory,
  onResetFilters,
  isLoading
}) => {
  const [mode, setMode] = React.useState<'verified' | 'historical'>('verified');
  const comparisons = useBestPriceComparisons(filteredData, comparisonFilter, mode);
  return (
    <main className="py-8 md:py-12 lg:py-16 px-4 sm:px-6" role="main">
      <div className="container mx-auto max-w-7xl space-y-6 md:space-y-8">
        
        {/* Search and Filters */}
        <SearchAndFilters
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onComparisonFilterChange={setComparisonFilter}
          onCategoryFilter={setSelectedCategory}
          onResetFilters={onResetFilters}
          searchQuery={searchQuery}
          sortBy={sortBy}
          comparisonFilter={comparisonFilter}
          selectedCategory={selectedCategory}
          totalResults={comparisons.length}
        />

        {/* Information Alert */}
        <Alert className="border-blue-200 bg-blue-50">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Última observación publicada: {formatPriceObservationDate(siteMetadata.lastUpdated)}. Cada producto puede tener una fecha distinta.
            Los precios pueden variar según la ubicación específica de la tienda. La vista vigente exige evidencia de ambas presentaciones de los últimos 14 días, disponibilidad registrada y unidades compatibles. Las referencias históricas y recetas estimadas no constituyen cotizaciones vigentes.
          </AlertDescription>
        </Alert>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de evidencia">
          <button type="button" aria-pressed={mode === 'verified'} className="rounded border px-4 py-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground" onClick={() => setMode('verified')}>Precios vigentes</button>
          <button type="button" aria-pressed={mode === 'historical'} className="rounded border px-4 py-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground" onClick={() => setMode('historical')}>Referencias históricas y recetas</button>
        </div>
        {mode === 'verified' && !isLoading && comparisons.length === 0 && <p role="status" className="text-sm text-muted-foreground">No hay comparaciones vigentes para estos filtros. Puedes consultar las referencias históricas y recetas sin interpretarlas como cotizaciones actuales.</p>}
        {mode === 'historical' && <p className="text-sm text-muted-foreground">Importes históricos o estimados, sin ranking de precios vigentes. Confirma los precios y disponibilidad con el comercio.</p>}
        {/* Comparisons Table */}
        <section id="comparisons" role="region" aria-labelledby="comparisons-heading" aria-live="polite" aria-atomic="true">
          <div className="mb-4 md:mb-6">
            <h2 id="comparisons-heading" className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
              Comparaciones de Productos
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Explora las comparaciones detalladas entre productos tradicionales y alternativas plant-based
            </p>
          </div>
          
          <OptimizedComparisonTable
            comparisons={comparisons}
            sortBy={mode === 'historical' ? 'store-name' : sortBy}
            isLoading={isLoading}
          />
        </section>
      </div>
    </main>
  );
};

export default ComparisonSection;
