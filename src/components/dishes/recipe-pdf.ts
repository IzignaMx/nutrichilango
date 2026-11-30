import pdfMake from 'pdfmake/build/pdfmake';
import helvetica from 'pdfmake/build/standard-fonts/Helvetica';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { INGREDIENT_NOTICE_SOURCE } from '@/data/dishes/ingredientNotices';
import { RECIPE_CATALOG_URL } from '@/data/dishes/recipeExport';

pdfMake.addFontContainer(helvetica);

export function createRecipePDFDefinition(text: string, recipeUrl?: string | null): TDocumentDefinitions {
  const [title, ...lines] = text.split('\n');
  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 40],
    info: { title, author: 'NutriChilango' },
    defaultStyle: { font: 'Helvetica', fontSize: 11, color: '#374151' },
    content: [
      { text: title, bold: true, fontSize: 20, color: '#166534', margin: [0, 0, 0, 8] },
      ...lines.map<Content>(line => (recipeUrl && line === 'Enlace de receta: ' + recipeUrl) || line === 'Catálogo de recetas: ' + RECIPE_CATALOG_URL || line === 'Referencia de etiquetado: ' + INGREDIENT_NOTICE_SOURCE
        ? { text: line, link: recipeUrl && line === 'Enlace de receta: ' + recipeUrl ? recipeUrl : line.endsWith(RECIPE_CATALOG_URL) ? RECIPE_CATALOG_URL : INGREDIENT_NOTICE_SOURCE, decoration: 'underline', color: '#166534', margin: [0, 4, 0, 0] }
        : { text: line || ' ', bold: line === 'Ingredientes' || line.startsWith('Alérgenos:') || line.startsWith('Pasos originales para '), margin: [0, 0, 0, 3] }),
    ],
  };
}

export function createRecipePDFBlob(text: string, recipeUrl?: string | null): Promise<Blob> {
  return pdfMake.createPdf(createRecipePDFDefinition(text, recipeUrl)).getBlob();
}
