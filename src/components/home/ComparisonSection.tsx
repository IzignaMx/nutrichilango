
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
  const comparisons = useBestPriceComparisons(filteredData, comparisonFilter);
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
            Los precios pueden variar según la ubicación específica de la tienda. Solo se muestran comparaciones con evidencia de ambas presentaciones de los últimos 14 días, disponibilidad registrada y unidades compatibles. Las referencias históricas y recetas estimadas no constituyen cotizaciones vigentes.
          </AlertDescription>
        </Alert>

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
            sortBy={sortBy}
            isLoading={isLoading}
          />
        </section>
      </div>
    </main>
  );
};

export default ComparisonSection;
