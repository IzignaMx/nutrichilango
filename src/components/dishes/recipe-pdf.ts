import pdfMake from 'pdfmake/build/pdfmake';
import helvetica from 'pdfmake/build/standard-fonts/Helvetica';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { INGREDIENT_NOTICE_SOURCE } from '@/data/dishes/ingredientNotices';
import { RECIPE_CATALOG_URL, splitRecipePrintSections } from '@/data/dishes/recipeExport';

pdfMake.addFontContainer(helvetica);

export function createRecipePDFDefinition(text: string, recipeUrl?: string | null): TDocumentDefinitions {
  const { title, beforeSteps, stepsAndFooter } = splitRecipePrintSections(text);
  const renderLine = (line: string): Content => {
    const link = recipeUrl && line === 'Enlace de receta: ' + recipeUrl ? recipeUrl
      : line === 'Catálogo de recetas: ' + RECIPE_CATALOG_URL ? RECIPE_CATALOG_URL
      : line === 'Referencia de etiquetado: ' + INGREDIENT_NOTICE_SOURCE ? INGREDIENT_NOTICE_SOURCE : null;
    if (link) return { text: line, link, decoration: 'underline', color: '#166534', margin: [0, 4, 0, 0] };
    const heading = line === 'Ingredientes' || line.startsWith('Alérgenos:') ||
      line.startsWith('Pasos originales para ') || line.startsWith('Información nutricional orientativa');
    return { text: line || ' ', bold: heading, margin: [0, 0, 0, heading ? 4 : 3] };
  };
  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 40],
    info: { title, author: 'NutriChilango' },
    defaultStyle: { font: 'Helvetica', fontSize: 11, color: '#374151' },
    footer: (currentPage, pageCount) => ({
      text: 'NutriChilango | ' + currentPage + ' / ' + pageCount,
      alignment: 'center', fontSize: 9, color: '#4b5563', margin: [0, 10, 0, 0],
    }),
    content: [
      { text: title, bold: true, fontSize: 20, color: '#166534', margin: [0, 0, 0, 8] },
      ...beforeSteps.map(renderLine),
      // Los pasos y el cierre de las recetas del catálogo caben juntos en una página.
      ...(stepsAndFooter.length ? [{ unbreakable: true, stack: stepsAndFooter.map(renderLine) }] : []),
    ],
  };
}

export function createRecipePDFBlob(text: string, recipeUrl?: string | null): Promise<Blob> {
  return pdfMake.createPdf(createRecipePDFDefinition(text, recipeUrl)).getBlob();
}
