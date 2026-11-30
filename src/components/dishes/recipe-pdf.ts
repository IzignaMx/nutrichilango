import pdfMake from 'pdfmake/build/pdfmake';
import helvetica from 'pdfmake/build/standard-fonts/Helvetica';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { RECIPE_CATALOG_URL } from '@/data/dishes/recipeExport';

pdfMake.addFontContainer(helvetica);

export function createRecipePDFDefinition(text: string): TDocumentDefinitions {
  const [title, ...lines] = text.split('\n');
  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 40],
    info: { title, author: 'NutriChilango' },
    defaultStyle: { font: 'Helvetica', fontSize: 11, color: '#374151' },
    content: [
      { text: title, bold: true, fontSize: 20, color: '#166534', margin: [0, 0, 0, 8] },
      ...lines.map<Content>(line => line === 'Catálogo de recetas: ' + RECIPE_CATALOG_URL
        ? { text: line, link: RECIPE_CATALOG_URL, decoration: 'underline', color: '#166534', margin: [0, 4, 0, 0] }
        : { text: line || ' ', bold: line === 'Ingredientes' || line.startsWith('Pasos originales para '), margin: [0, 0, 0, 3] }),
    ],
  };
}

export function createRecipePDFBlob(text: string): Promise<Blob> {
  return pdfMake.createPdf(createRecipePDFDefinition(text)).getBlob();
}
