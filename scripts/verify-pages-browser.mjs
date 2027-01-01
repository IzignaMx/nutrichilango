import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { pagesRoutes } from './pages-entries.ts';
import { PANTRY_PRODUCTS } from '../src/data/pantry/products.ts';
import { getPantryShoppingInfo } from '../src/data/pantry/shopping.ts';
import { assertPantryPDF } from './verify-pantry-pdf.mjs';

// Cada entrada debe ser reconocible en el navegador, no solo devolver HTTP 200.
const headings = new Map([
  ['/', { name: 'Comparaciones de Productos', level: 2 }],
  ['/dishes-comparison', { name: '🌮 ¡Revoluciona Tu Cocina Mexicana!' }],
  ['/about', { name: 'Acerca de Nosotros' }],
  ['/how-it-works', { name: 'Cómo Funciona' }],
  ['/data-sources', { name: 'Fuentes de Datos' }],
  ['/guide', { name: 'Guía de Uso' }],
  ['/privacy', { name: 'Política de Privacidad' }],
  ['/terms', { name: 'Términos de Uso' }],
  ['/accessibility', { name: 'Accesibilidad' }],
  ['/despensa', { name: 'Creador de Despensa Vegana' }],
  ['/emprendimientos', { name: /^Directorio de Emprendimientos\s*Plant-Based$/ }],
]);
assert.deepEqual([...headings.keys()].sort(), ['/', ...pagesRoutes].sort());

const dist = path.resolve('dist');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    let file = path.resolve(dist, '.' + decodeURIComponent(url.pathname));
    if (file !== dist && !file.startsWith(dist + path.sep)) {
      response.writeHead(404).end('No encontrado');
      return;
    }
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      file = path.join(file, 'index.html');
    }
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR'].includes(error.code)) {
      response.writeHead(404).end('No encontrado');
    } else {
      response.writeHead(500).end('Error en la prueba estática');
      console.error(error);
    }
  }
});

await readFile(path.join(dist, 'index.html'));
await assert.rejects(stat(path.join(dist, '404.html')), { code: 'ENOENT' });
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const origin = `http://127.0.0.1:${server.address().port}`;
const unknown = origin + '/ruta-inexistente-para-prueba';

let browser;
try {
  const domain = await fetch(origin + '/CNAME', { redirect: 'error' });
  assert.equal(domain.status, 200, 'El build debe incluir CNAME.');
  assert.equal((await domain.text()).trim(), 'nutrichilango.izignamx.com');
  for (const route of headings.keys()) {
    const direct = await fetch(origin + route + '?verify=direct');
    const canonical = route === '/' ? '/' : `${route}/`;
    assert.equal(direct.status, 200, `Entrada estática ${route}`);
    assert.equal(direct.url, `${origin}${canonical}?verify=direct`);
    assert.match(await direct.text(), /id="root"/, `HTML de entrada ${route}`);
  }
  const missing = await fetch(unknown, { redirect: 'error' });
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), 'No encontrado');
  if (process.argv[2] === '--http-only') {
    console.log(`${headings.size} entradas estáticas 200 y URL desconocida 404 (sin Chromium).`);
  } else {
    const { chromium } = await import('playwright');
    browser = await chromium.launch();
    const context = await browser.newContext({
      serviceWorkers: 'block',
      timezoneId: 'UTC',
      viewport: { width: 390, height: 844 },
    });
    // Verificar solo dist: bloquear conectores, tiendas y demás solicitudes remotas.
    await context.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    // Fixture only in browser smoke: never write a simulated audit date to dist.
    const { rows, sourceUrl, archiveSha256, member, memberSha256, auditRun } = JSON.parse(await readFile('src/data/prices/profeco-observations.json', 'utf8'));
    await page.route(origin + '/profeco-published.json', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ rows, sourceUrl, archiveSha256, member, memberSha256, evidenceRun: auditRun, status: {
        schemaVersion: 1, source: 'Profeco QQP', checkedAt: '2026-11-29T05:16:19.123Z',
        coverageEnd: '2026-10-31', mode: 'validated-cache', catalogChanged: false,
      }}),
    }));
    for (const [route, { name, level = 1 }] of headings) {
      const canonical = route === '/' ? '/' : `${route}/`;
      const expectedUrl = `${origin}${canonical}?verify=direct`;
      const heading = page.getByRole('heading', { name, level, exact: true });
      assert.equal((await page.goto(origin + route + '?verify=direct')).status(), 200, `Navegación ${route}`);
      await heading.waitFor();
      assert.equal(page.url(), expectedUrl);
      assert.equal((await page.reload()).status(), 200, `Recarga ${route}`);
      await heading.waitFor();
      assert.equal(page.url(), expectedUrl);
      console.log(`Chromium: entrada y recarga verificadas para ${route}.`);
    }

    // NUT-051: comprobar que la cuadrícula de pestañas cabe y navega por teclado.
    for (const width of [360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(origin + '/accessibility/');
      await page.getByRole('heading', { name: 'Accesibilidad', exact: true }).waitFor();
      await page.getByText(/No se ha acreditado la conformidad completa/).waitFor();
      const tabs = page.getByRole('tablist');
      const listBounds = await tabs.boundingBox();
      assert.ok(listBounds, `Lista de pestañas visible a ${width}px`);
      for (const tab of await tabs.getByRole('tab').all()) {
        const bounds = await tab.boundingBox();
        assert.ok(bounds && bounds.x >= listBounds.x && bounds.y >= listBounds.y
          && bounds.x + bounds.width <= listBounds.x + listBounds.width + 1
          && bounds.y + bounds.height <= listBounds.y + listBounds.height + 1,
        `Pestaña dentro de su lista a ${width}px`);
      }
      await page.getByRole('tab', { name: 'Visual', exact: true }).focus();
      await page.keyboard.press('ArrowRight');
      await page.getByRole('tab', { name: 'Teclado', selected: true }).waitFor();
      await page.getByText(/Saltar al contenido principal»/).waitFor();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Chromium: pestañas de accesibilidad contenidas y navegación por teclado a 360, 390 y 430 px.');

    await page.goto(origin + '/emprendimientos/');
    await page.getByRole('heading', { name: 'Nómada psy kitchen', exact: true }).waitFor();
    await page.getByText(/Última consulta automática verificada \(Profeco\): 28 de noviembre de 2026/).waitFor();
    await page.getByText(/Cobertura de Profeco: 31 de octubre de 2026/).waitFor();
    await page.getByText(/Última auditoría de fuente publicada \(Profeco\): 28 de noviembre de 2026/).waitFor();
    const nomadaPhoto = page.getByRole('img', { name: /charolas de comida/i });
    await nomadaPhoto.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.images].some(img => img.alt.includes('Charolas de comida') && img.complete && img.naturalWidth === 480 && img.naturalHeight === 640));
    assert.equal(await page.getByRole('link', { name: 'Ver publicación original' }).getAttribute('href'), 'https://www.instagram.com/nomada_dark_kitchen_/p/Df0VwRpgDnA/');
    assert.equal(await page.getByRole('link', { name: 'Ver menú publicado' }).getAttribute('href'), 'https://www.instagram.com/nomada_dark_kitchen_/p/DeXnG93lDwT/');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    console.log('Chromium: primera ficha, foto local y enlaces de Nómada verificados.');

    await page.goto(origin + '/guide/');
    await page.getByRole('heading', { name: 'Empieza por una comida que te gustaría preparar' }).waitFor();
    await page.getByRole('link', { name: 'Ver recetas: cocinar con frijoles' }).click();
    await page.getByRole('heading', { name: 'Meta de inicio: Cocinar con frijoles' }).waitFor();
    await page.getByText('2 platillos encontrados', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Quitar meta de inicio y sus filtros' }).click();
    await page.getByText('35 platillos encontrados', { exact: true }).waitFor();
    await page.goto(origin + '/dishes-comparison/?objetivo=economicas');
    assert.equal(await page.getByRole('combobox', { name: 'Presupuesto estimado por porción' }).inputValue(), '20');
    await page.goto(origin + '/dishes-comparison/?objetivo=sin-horno');
    assert.equal(await page.getByRole('checkbox', { name: 'Horno', exact: true }).isChecked(), true);
    await page.goto(origin + '/dishes-comparison/?objetivo=tacos');
    assert.equal(await page.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' }).inputValue(), 'tacos');
    console.log('Chromium: metas prácticas de inicio y filtros editables verificados.');
    await page.goto(origin + '/dishes-comparison/');
    const ingredientFilter = page.getByRole('combobox', { name: 'Ingrediente principal' });
    const categoryFilter = page.getByRole('combobox', { name: 'Categoría' });
    await ingredientFilter.click();
    await page.getByRole('option', { name: 'Tofu', exact: true }).click();
    await page.getByText('2 platillos encontrados', { exact: true }).waitFor();
    assert.equal(await page.getByText('Principal: Tofu', { exact: true }).count(), 2);
    assert.equal(await page.getByText('Principal: Soya texturizada', { exact: true }).count(), 0);
    await categoryFilter.click();
    await page.getByRole('option', { name: '🌮 Platillos Mexicanos', exact: true }).click();
    await page.getByText('No se encontraron platillos', { exact: true }).waitFor();
    await ingredientFilter.click();
    await page.getByRole('option', { name: 'Soya texturizada', exact: true }).click();
    await page.getByText('10 platillos encontrados', { exact: true }).waitFor();
    assert.equal(await page.getByText('Principal: Soya texturizada', { exact: true }).count(), 10);
    await ingredientFilter.click();
    await page.getByRole('option', { name: 'Todos los ingredientes', exact: true }).click();
    await page.getByText('17 platillos encontrados', { exact: true }).waitFor();
    const dishSearch = page.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' });
    await dishSearch.fill('ALBONDIGAS soja');
    await page.getByText('1 platillo encontrado', { exact: true }).waitFor();
    await page.getByText('Principal: Soya texturizada', { exact: true }).waitFor();
    await dishSearch.fill('lasana tofu');
    await page.getByText('No se encontraron platillos', { exact: true }).waitFor();
    await dishSearch.focus();
    await page.keyboard.press('Tab');
    await page.getByRole('button', { name: 'Limpiar búsqueda' }).and(page.locator(':focus')).waitFor();
    await page.keyboard.press('Enter');
    await dishSearch.and(page.locator(':focus')).waitFor();
    await page.getByText('17 platillos encontrados', { exact: true }).waitFor();
    await dishSearch.fill('tinga');
    const maxTime = page.getByRole('combobox', { name: 'Tiempo indicado máximo' });
    const maxBudget = page.getByRole('combobox', { name: 'Presupuesto estimado por porción' });
    await maxTime.selectOption('30');
    await maxBudget.selectOption('20');
    await page.getByText('1 platillo encontrado', { exact: true }).waitFor();
    await maxBudget.selectOption('10');
    await page.getByText('No se encontraron platillos', { exact: true }).waitFor();
    await maxBudget.selectOption('all');
    await maxTime.selectOption('15');
    await page.getByText('No se encontraron platillos', { exact: true }).waitFor();
    await maxTime.selectOption('all');
    await page.getByText('1 platillo encontrado', { exact: true }).waitFor();
    const technique = page.getByRole('combobox', { name: 'Técnica de preparación mencionada' });
    await technique.selectOption('sauteed');
    const oven = page.getByRole('checkbox', { name: 'Horno', exact: true });
    const blender = page.getByRole('checkbox', { name: 'Licuadora', exact: true });
    await oven.check();
    await page.getByText('1 platillo encontrado', { exact: true }).waitFor();
    await blender.check();
    await page.getByText('No se encontraron platillos', { exact: true }).waitFor();
    await blender.uncheck();
    await page.getByText('1 platillo encontrado', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Ver Receta Completa', exact: true }).click();
    const scaledDialog = page.getByRole('dialog');
    const recipePortions = scaledDialog.getByRole('combobox', { name: 'Porciones de la receta' });
    await recipePortions.selectOption('8');
    await scaledDialog.getByText(/Estimación proporcional del platillo: \$109\.20 MXN/).waitFor();
    await scaledDialog.getByText(/Pasos originales para 4 porciones/).waitFor();
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    await scaledDialog.getByRole('button', { name: 'Copiar ficha de receta' }).click();
    await scaledDialog.getByText('Ficha copiada. Puedes pegarla en un mensaje.').waitFor();
    const recipeText = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(recipeText, /8 porciones \(4 porciones originales\)/);
    assert.match(recipeText, /\$109\.20 MXN/);
    assert.match(recipeText, /Pasos originales para 4 porciones/);
    await scaledDialog.getByText('Soya: Soya texturizada gruesa', { exact: true }).waitFor();
    assert.match(recipeText, /Soya: Soya texturizada gruesa/);
    assert.match(recipeText, /No garantiza ausencia de alérgenos/);
    assert.doesNotMatch(recipeText, /Mayor proteína que el pollo/i);
    await scaledDialog.getByRole('button', { name: 'Copiar enlace de receta' }).click();
    await scaledDialog.getByText('Enlace de receta copiado.').waitFor();
    const recipeLink = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    assert.equal(recipeLink.searchParams.get('receta'), 'mexican/tinga-soya');
    assert.equal(recipeLink.searchParams.get('porciones'), '8');
    assert.deepEqual([...recipeLink.searchParams.keys()], ['receta', 'porciones']);
    assert.ok(recipeText.includes('Enlace de receta: ' + recipeLink.toString()));
    const recipeDownload = page.waitForEvent('download');
    await scaledDialog.getByRole('button', { name: 'Descargar PDF para imprimir' }).click();
    const recipePDF = await recipeDownload;
    assert.equal(recipePDF.suggestedFilename(), 'receta-nutrichilango-8-porciones.pdf');
    const recipeBytes = await readFile(await recipePDF.path());
    assert.equal(recipeBytes.subarray(0, 5).toString('ascii'), '%PDF-');
    assert.ok(recipeBytes.length > 1000);
    await scaledDialog.getByRole('button', { name: 'Restablecer porciones originales' }).click();
    assert.equal(await recipePortions.inputValue(), '4');
    await page.keyboard.press('Escape');
    await scaledDialog.waitFor({ state: 'hidden' });
    await page.goto(origin + recipeLink.pathname + recipeLink.search);
    const linkedDialog = page.getByRole('dialog', { name: /Tinga de Soya Texturizada Tradicional/ });
    await linkedDialog.waitFor();
    assert.equal(await linkedDialog.getByRole('combobox', { name: 'Porciones de la receta' }).inputValue(), '8');
    await page.reload();
    await linkedDialog.waitFor();
    assert.equal(await linkedDialog.getByRole('combobox', { name: 'Porciones de la receta' }).inputValue(), '8');
    await page.keyboard.press('Escape');
    await linkedDialog.waitFor({ state: 'hidden' });
    assert.equal(new URL(page.url()).searchParams.has('receta'), false);
    await page.getByRole('heading', { name: /Revoluciona Tu Cocina Mexicana/ }).and(page.locator(':focus')).waitFor();
    console.log('Chromium: búsqueda, filtros combinados, escalado y enlace directo verificados.');

    // NUT-011/051: conservar el foco al retirar un control condicional de búsqueda.
    for (const width of [360, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(origin + '/dishes-comparison/');
      const search = page.getByRole('searchbox', { name: 'Buscar platillos o ingredientes' });
      await search.fill('lasana tofu');
      await page.getByText('1 platillo encontrado', { exact: true }).waitFor();
      await search.focus();
      await page.keyboard.press('Tab');
      await page.getByRole('button', { name: 'Limpiar búsqueda' }).and(page.locator(':focus')).waitFor();
      await page.keyboard.press('Enter');
      await search.and(page.locator(':focus')).waitFor();
      assert.equal(await search.inputValue(), '');
      await page.getByText('35 platillos encontrados', { exact: true }).waitFor();
      await search.fill('lasana tofu');
      const timeLimit = page.getByRole('combobox', { name: 'Tiempo indicado máximo' });
      await timeLimit.selectOption('15');
      await page.getByText('No se encontraron platillos', { exact: true }).waitFor();
      const reset = page.getByRole('button', { name: 'Restablecer filtros del catálogo' });
      await reset.focus();
      await page.keyboard.press('Enter');
      await reset.and(page.locator(':focus')).waitFor();
      assert.equal(await search.inputValue(), '');
      assert.equal(await timeLimit.inputValue(), 'all');
      await page.getByText('35 platillos encontrados', { exact: true }).waitFor();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Chromium: retorno de foco al limpiar búsqueda a 360, 390 y 430 px; restablecimiento de filtros a 360 y 430 px.');

    await page.goto(origin + '/');
    await page.getByText(/No hay comparaciones vigentes para estos filtros/).waitFor();
    await page.getByRole('button', { name: 'Referencias históricas y recetas' }).click();
    await page.getByRole('heading', { name: 'Comparaciones de Productos', exact: true }).waitFor();
    assert.equal(await page.getByText('🎯 Promoción', { exact: true }).count(), 0);
    assert.equal(await page.getByText(/¡OFERTA ESPECIAL!/).count(), 0);
    console.log('Chromium: promociones históricas no se muestran como activas sin evidencia.');

    const comparisonRegion = page.getByRole('region', { name: 'Tabla de comparaciones de productos' });
    const pairHeadings = comparisonRegion.getByRole('heading', { name: / vs / });
    const allPairs = await pairHeadings.count();
    assert.ok(allPairs > 0);
    await page.getByText(allPairs + ' comparaciones', { exact: true }).waitFor();
    await page.getByRole('button', { name: /Filtros/i }).click();
    await page.getByRole('combobox', { name: 'Tipo de Comparación' }).click();
    await page.getByRole('option', { name: 'Comercial vs Comercial', exact: true }).click();
    const commercialCount = await pairHeadings.count();
    assert.ok(commercialCount > 0 && commercialCount < allPairs);
    await page.getByText(commercialCount + ' comparaciones', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Limpiar Todo' }).click();
    await page.getByText(allPairs + ' comparaciones', { exact: true }).waitFor();
    console.log('Chromium: contador y filtro comercial verificados.');

    // Tomar los valores de la fuente versionada; no inmovilizar una observación futura válida.
    const stores = JSON.parse(await readFile(new URL('../src/data/stores/conventional.json', import.meta.url), 'utf8'));
    const store = stores.find(({ id }) => id === 'soriana-1');
    const pair = store?.products.find(({ id }) => id === 'beef-vs-tofu-1');
    assert.ok(pair, 'Falta la comparación histórica representativa');
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill(pair.traditional.name);
    await page.getByRole('heading', { name: `${pair.traditional.name} vs ${pair.plantBased.name}`, exact: true }).locator('xpath=../../../..').getByText('Ver comparación histórica de Soriana Hiper Santa Fe', { exact: true }).click();
    for (const { name, unit, price, lastUpdated } of [pair.traditional, pair.plantBased]) {
      assert.ok(Number.isFinite(price) && price > 0, `Importe inválido: ${name}`);
      // Calcular el precio por kg sin compartir el normalizador de la aplicación.
      const pack = /^(\d+(?:[.,]\d+)?)\s*(kg|g)$/i.exec(unit);
      assert.ok(pack && Number(pack[1].replace(',', '.')) > 0, `Presentación inválida: ${name}`);
      const quantity = Number(pack[1].replace(',', '.'));
      const kilograms = pack[2].toLowerCase() === 'g' ? quantity / 1000 : quantity;
      assert.match(lastUpdated ?? '', /^\d{4}-\d{2}-\d{2}T/, `Falta fecha ISO: ${name}`);
      const observed = new Date(lastUpdated);
      assert.ok(Number.isFinite(observed.getTime()), `Fecha de observación inválida: ${name}`);
      // Chromium corre en UTC; la fecha visible debe corresponder a Ciudad de México.
      const date = new Intl.DateTimeFormat('es-MX', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City',
      }).format(observed);

      const product = page.getByRole('heading', { name, level: 3, exact: true }).locator('xpath=../..');
      await product.getByText(`$${price.toFixed(2)}`, { exact: true }).waitFor();
      await product.getByText(unit, { exact: true }).waitFor();
      await product.getByText(`$${(price / kilograms).toFixed(2)}/kg`, { exact: true }).waitFor();
      await product.getByText(`Observación: ${date}`, { exact: true }).waitFor();
    }
    await page.getByText(/Última observación publicada:.+Cada producto puede tener una fecha distinta/).waitFor();
    console.log('Chromium: importes, presentaciones y fechas históricas verificados en la comparación pública.');

    await page.getByText('Veggie Express molida de quinoa y soya', { exact: true }).waitFor();
    await page.getByText('$233.33 MXN/kg', { exact: true }).waitFor();
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Nuggets Plant-Based');
    await page.getByText('Pilgrim’s nuggets de pollo', { exact: true }).waitFor();
    await page.getByText('$170.00 MXN/kg', { exact: true }).waitFor();
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Tempeh de Soya');
    await page.getByText('Bintang tempeh de soya', { exact: true }).waitFor();
    await page.getByText('$155.00 MXN/kg', { exact: true }).waitFor();
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Symken');
    const economy = page.getByRole('region', { name: 'Opciones económicas observadas' }).filter({ hasText: 'Great Value leche entera' });
    await economy.getByText('Great Value soya sin azúcar', { exact: true }).waitFor();
    await economy.getByText('Symkën soya natural en polvo', { exact: true }).filter({ visible: true }).waitFor();
    await economy.getByText('$35.00 MXN/L', { exact: true }).waitFor();
    await economy.getByText('$24.87 MXN/L preparado', { exact: true }).waitFor();
    await economy.getByText('Ver otras ofertas consultadas', { exact: true }).click();
    await economy.getByText('Agotado en la consulta', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    console.log('Chromium: selección económica, rendimiento y agotados verificados.');

    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Leche de Almendra Sin Azúcar');
    const almond = page.getByRole('region', { name: 'Opciones económicas observadas' }).filter({ hasText: 'Great Value almendra sin azúcar' });
    await almond.getByText('$35.00 MXN/L', { exact: true }).waitFor();
    await almond.getByText('$55.00 MXN/L', { exact: true }).waitFor();
    assert.equal(await almond.getByText(/producto animal|desembolso animal/i).count(), 0);
    assert.equal(await almond.getByText('Disponibilidad sin confirmar (fuera del ranking)', { exact: true }).isVisible(), false, 'El estado desplegado no debe heredarse de otra tarjeta al buscar.');
    await almond.getByText('Ver otras ofertas consultadas', { exact: true }).click();
    await almond.getByText('Disponibilidad sin confirmar (fuera del ranking)', { exact: true }).waitFor();

    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Tofu Natural Firme');
    const tofuVarieties = page.getByRole('region', { name: 'Opciones económicas observadas' }).filter({ hasText: 'Empátika tofu natural' });
    await tofuVarieties.getByText('Menor costo por kilogramo de tofu natural firme', { exact: true }).waitFor();
    await tofuVarieties.getByText('$69.00 MXN por presentación', { exact: true }).waitFor();
    await tofuVarieties.getByText('Menor costo de tofu ahumado por kilogramo', { exact: true }).waitFor();
    assert.equal(await tofuVarieties.getByText('$159.00 MXN/kg', { exact: true }).count(), 2);
    assert.equal(await tofuVarieties.getByText(/producto animal|desembolso animal/i).count(), 0);

    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Queso Vegano Cheddar');
    const cheese = page.getByRole('region', { name: 'Opciones económicas observadas' }).filter({ hasText: 'Güd tipo cheddar' });
    await cheese.getByText('$275.00 MXN/kg', { exact: true }).waitFor();
    await cheese.getByText('$80.00 MXN por presentación', { exact: true }).waitFor();
    await cheese.getByText('$206.00 MXN/kg', { exact: true }).waitFor();
    await cheese.getByText(/posible presencia de leche y soya/).waitFor();
    assert.equal(await cheese.getByText(/producto animal|desembolso animal/i).count(), 0);
    await cheese.getByText('Ver otras ofertas consultadas', { exact: true }).click();
    await cheese.getByText('Agotado en la consulta', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);

    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Tofu Comercial');
    const tofuCard = page.getByRole('heading', { name: 'Tofu Comercial vs Tofu Casero', exact: true }).locator('xpath=../../../..');
    await tofuCard.getByText('Subtotal de ingredientes documentados: $16.64 MXN', { exact: true }).waitFor();
    await tofuCard.getByText('Desembolso por paquetes: $112.20 MXN', { exact: true }).waitFor();
    await tofuCard.getByText(/Rendimiento final sin verificar/).waitFor();
    assert.equal(await tofuCard.getByText('$70.00/kg', { exact: true }).isVisible(), false);
    assert.equal(await tofuCard.getByText('-67.0%', { exact: true }).isVisible(), false);
    const historicalTofu = tofuCard.getByText('Ver importes históricos no equivalentes', { exact: true });
    await historicalTofu.click();
    await tofuCard.getByText('$70.00/kg', { exact: true }).waitFor();
    await historicalTofu.click();
    await tofuCard.getByRole('button', { name: 'Ver Receta y Preparación' }).click();
    const tofuRecipe = page.getByRole('dialog');
    const tofuCosts = tofuRecipe.getByRole('region', { name: 'Costos con referencias consultadas' });
    await tofuCosts.getByText('Subtotal de los ingredientes indicados: $16.64 MXN', { exact: true }).waitFor();
    await tofuCosts.getByText('Desembolso si compras todos estos paquetes desde cero: $112.20 MXN', { exact: true }).waitFor();
    assert.equal(await tofuCosts.getByRole('link', { name: /Click Abasto/ }).getAttribute('href'), 'https://clickabasto.com/products/frijol-soya-por-1-kg');
    await tofuCosts.getByText(/El rendimiento final no se ha medido/).waitFor();
    assert.equal(await tofuCosts.getByRole('region', { name: 'Alternativa de menor desembolso' }).count(), 0);
    await page.keyboard.press('Escape');
    await tofuRecipe.waitFor({ state: 'hidden' });
    console.log('Chromium: costo proporcional, desembolso y referencia directa de tofu casero verificados.');
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Leche de Almendra Casera');
    const almondRecipeCard = page.getByRole('heading', { name: 'Leche Entera de Vaca vs Leche de Almendra Casera', exact: true }).locator('xpath=../../../..');
    await almondRecipeCard.getByText('Subtotal parcial de ingredientes documentados: $55.95 MXN', { exact: true }).waitFor();
    await almondRecipeCard.getByText('Desembolso parcial por paquetes: $378.50 MXN', { exact: true }).waitFor();
    await almondRecipeCard.getByText('Otra selección con menor desembolso parcial: $253.50 MXN', { exact: true }).waitFor();
    await almondRecipeCard.getByText('Costo proporcional parcial alternativo: $56.85 MXN', { exact: true }).waitFor();
    await almondRecipeCard.getByRole('button', { name: 'Ver Receta y Preparación' }).click();
    const almondRecipeDialog = page.getByRole('dialog');
    const almondRecipeCosts = almondRecipeDialog.getByRole('region', { name: 'Costos con referencias consultadas' });
    await almondRecipeCosts.getByText(/3 de 4 ingredientes con referencia directa/).waitFor();
    await almondRecipeCosts.getByText('Sin referencia comparable.', { exact: true }).waitFor();
    assert.equal(await almondRecipeCosts.getByRole('link', { name: /Click Abasto/ }).first().getAttribute('href'), 'https://clickabasto.com/collections/despensa/products/almendra-pelada-250-g');
    const alternative = almondRecipeCosts.getByRole('region', { name: 'Alternativa de menor desembolso' });
    await alternative.getByText('Desembolso parcial alternativo: $253.50 MXN', { exact: true }).waitFor();
    await alternative.getByText('Murralh extracto natural de vainilla: 1 × 125 ml · $170.00 MXN', { exact: true }).waitFor();
    assert.equal(await alternative.getByRole('link', { name: /Productores de Vainilla de Cachiki/ }).getAttribute('href'), 'https://www.walmart.com.mx/ip/extracto-de-vainilla-100-natural-vainilla-murralh-125-ml/00750032627711?classType=REGULAR');
    await almondRecipeCosts.getByText(/costo por unidad de producto terminado/).waitFor();
    await page.keyboard.press('Escape');
    await almondRecipeDialog.waitFor({ state: 'hidden' });
    console.log('Chromium: subtotal parcial y fuente directa de bebida casera de almendra verificados.');
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('Hamburguesa Plant-Based Comercial');
    const beanCard = page.getByRole('heading', { name: 'Hamburguesa Plant-Based Comercial vs Hamburguesa Casera de Frijoles', exact: true }).locator('xpath=../../../..');
    await beanCard.getByText('Sin referencias directas para los ingredientes de esta receta.', { exact: true }).waitFor();
    assert.equal(await beanCard.getByText('-87.0%', { exact: true }).isVisible(), false);
    await beanCard.getByRole('button', { name: 'Ver Receta y Preparación' }).click();
    await page.getByRole('dialog').waitFor();
    await page.keyboard.press('Escape');

    const pantryContext = await browser.newContext({
      serviceWorkers: 'block',
      viewport: { width: 390, height: 844 },
      acceptDownloads: true,
    });
    await pantryContext.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await pantryContext.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    await pantryContext.addInitScript(() => { Math.random = () => 0.01; });
    const pantryPage = await pantryContext.newPage();
    const pdfCheck = await assertPantryPDF(pantryPage);
    assert.equal((await pantryPage.goto(origin + '/despensa')).status(), 200);
    await pantryPage.getByRole('heading', { name: 'Creador de Despensa Vegana', level: 1 }).waitFor();
    assert.equal(new URL(pantryPage.url()).search, '', 'El recorrido de teclado no usa un enlace compartido.');
    assert.equal(await pantryPage.evaluate(() => localStorage.getItem('nutrichilango-storage')), null);
    const pantryButton = (name) => pantryPage.getByRole('button', { name, exact: true });
    async function tabTo(target, name) {
      const focused = target.and(pantryPage.locator(':focus'));
      for (let attempt = 0; attempt < 40; attempt++) {
        if (await focused.count() === 1) return;
        await pantryPage.keyboard.press('Tab');
      }
      assert.equal(await focused.count(), 1, `Tab debe alcanzar ${name}.`);
    }
    async function activateWithEnter(name) {
      await tabTo(pantryButton(name), name);
      await pantryPage.keyboard.press('Enter');
    }

    await activateWithEnter('4');
    await activateWithEnter('Siguiente');
    await activateWithEnter('Económico');
    await activateWithEnter('Sin gluten');
    await activateWithEnter('Fácil preparación');
    await activateWithEnter('Siguiente');
    const frequency = pantryPage.getByRole('group', { name: 'Frecuencia de compras' });
    const weekly = frequency.getByRole('radio', { name: 'Semanal' });
    const biweekly = frequency.getByRole('radio', { name: 'Quincenal' });
    assert.equal(await pantryButton('Generar lista').isDisabled(), true);
    await tabTo(weekly, 'Semanal en el grupo Frecuencia de compras');
    assert.equal(await weekly.isChecked(), false, 'Recibir el foco no debe seleccionar una frecuencia.');
    await pantryPage.keyboard.press('ArrowRight');
    assert.equal(await biweekly.isChecked(), true, 'Una flecha a la derecha debe seleccionar Quincenal.');
    assert.equal(await biweekly.evaluate((radio) => radio.matches(':focus-visible')), true);
    assert.notEqual(await biweekly.evaluate((radio) => getComputedStyle(radio.labels[0]).boxShadow), 'none');
    await activateWithEnter('Generar lista');
    await pantryPage.getByText('Para 4 personas • Quincenal', { exact: true }).waitFor();
    console.log('Chromium: frecuencia seleccionada y lista generada solo con teclado desde /despensa sin parámetros.');
    const eligibleNames = new Set(PANTRY_PRODUCTS.filter(({ isGlutenFree }) => isGlutenFree === true).map(item => getPantryShoppingInfo(item).name));
    async function assertRestrictedCopy(page) {
      await page.getByText(/no verifica productos empacados ni el contacto cruzado/i).waitFor();
      assert.equal(await page.getByText(/trigo partido precocido/i).count(), 0);
      await page.waitForFunction(async () => (await navigator.clipboard.readText()).length > 0);
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(copied.length > 0, 'La lista copiada no debe estar vacía.');
      const names = copied.split('\n').map((line) => {
        assert.match(line, /^.+: .+ - \$\d+\.\d{2} \| Origen: Estimación de NutriChilango/);
        assert.ok(line.includes('Buscar: https://www.google.com/search?q='));
        return line.split(': ', 1)[0];
      });
      assert.ok(names.every((name) => eligibleNames.has(name)), 'Copiar no debe incluir productos sin marca afirmativa.');
    }
    await pantryPage.evaluate(() => navigator.clipboard.writeText(''));
    await activateWithEnter('Copiar');
    await assertRestrictedCopy(pantryPage);
    await pdfCheck({ activateWithEnter, expectedFilename: 'despensa-vegana-4personas-biweekly.pdf' });
    await activateWithEnter('Compartir configuración');
    await pantryPage.getByText('Enlace copiado', { exact: true }).waitFor();
    await pantryPage.getByText('Enlace copiado', { exact: true }).waitFor();
    const sharedUrl = new URL(await pantryPage.evaluate(() => navigator.clipboard.readText()));
    assert.equal(sharedUrl.origin + sharedUrl.pathname, origin + '/despensa');
    assert.deepEqual(Object.fromEntries(sharedUrl.searchParams), { size: '4', prefs: 'Económico,Sin gluten,Fácil preparación', freq: 'biweekly' });
    await pantryContext.close();

    const reader = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    await reader.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await reader.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    await reader.addInitScript(() => { Math.random = () => 0.01; });
    const sharedPage = await reader.newPage();
    assert.equal((await sharedPage.goto(sharedUrl.href)).status(), 200);
    const useShared = sharedPage.getByRole('button', { name: 'Usar configuración compartida' });
    await useShared.waitFor();
    assert.equal(await sharedPage.evaluate(() => localStorage.getItem('nutrichilango-storage')), null);
    assert.equal((await sharedPage.reload()).status(), 200);
    await useShared.click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    assert.equal(await sharedPage.getByRole('radio', { name: 'Quincenal' }).isChecked(), true);
    await sharedPage.getByRole('button', { name: 'Generar lista' }).click();
    await sharedPage.getByRole('heading', { name: 'Tu despensa personalizada' }).waitFor();
    await sharedPage.evaluate(() => navigator.clipboard.writeText(''));
    await sharedPage.getByRole('button', { name: 'Copiar', exact: true }).click();
    await assertRestrictedCopy(sharedPage);

    // Conservar el mismo perfil y su lista previa al abrir una combinación sin coincidencias.
    const unmatched = new URL(sharedUrl);
    unmatched.searchParams.set('prefs', 'Sin gluten,Orgánico');
    assert.equal((await sharedPage.goto(unmatched.href)).status(), 200);
    await useShared.click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    await sharedPage.getByRole('button', { name: 'Generar lista' }).click();
    await sharedPage.getByText(/No hay productos del catálogo que coincidan/i).waitFor();
    for (const name of ['Copiar', 'PDF', 'Vista Previa']) {
      assert.equal(await sharedPage.getByRole('button', { name, exact: true }).isDisabled(), true);
    }
    assert.equal(await sharedPage.getByRole('button', { name: 'Compartir configuración' }).isEnabled(), true);
    const persisted = await sharedPage.evaluate(() => JSON.parse(localStorage.getItem('nutrichilango-storage')).state);
    assert.deepEqual(persisted.generatedPantry, []);
    console.log('Chromium: exclusión preservada al crear, copiar y aplicar un enlace; sin lista anterior si no hay coincidencias.');
    await sharedPage.getByRole('button', { name: 'Nueva lista' }).click();
    await sharedPage.getByRole('button', { name: '4', exact: true }).click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    assert.equal(await sharedPage.getByRole('radio', { checked: true }).count(), 0);
    assert.equal(await sharedPage.getByRole('button', { name: 'Generar lista' }).isDisabled(), true);
    // Sin restricciones: el nombre local, la referencia del precio y la guía son visibles.
    const unrestricted = new URL(origin + '/despensa?size=2&prefs=&freq=weekly');
    assert.equal((await sharedPage.goto(unrestricted.href)).status(), 200);
    await useShared.click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    await sharedPage.getByRole('button', { name: 'Siguiente' }).click();
    await sharedPage.getByRole('button', { name: 'Generar lista' }).click();
    const bulgur = sharedPage.getByText('Trigo partido precocido (bulgur)', { exact: true });
    await bulgur.waitFor();
    const bulgurCard = bulgur.locator('../../..');
    assert.equal(await bulgurCard.getByText('$35.00', { exact: true }).count(), 1);
    assert.equal(await bulgurCard.getByText(/contiene gluten/i).count(), 1);
    assert.equal(await bulgurCard.getByText(/\$70.00 MXN por 1 kg/).count(), 1);
    assert.equal(await bulgurCard.getByRole('link', { name: 'Sinai Deli: bulgur Krinos, 1 kg' }).getAttribute('href'), 'https://shop.sinaidelibakery.com/producto/bulgur-krinos-1-kg-8535');
    const generated = await sharedPage.evaluate(() => JSON.parse(localStorage.getItem('nutrichilango-storage')).state.generatedPantry);
    assert.equal(await sharedPage.getByRole('link', { name: /Buscar .* en CDMX/ }).count(), generated.length);
    assert.equal(await sharedPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await sharedPage.getByRole('button', { name: 'Copiar', exact: true }).click();
    await sharedPage.waitForFunction(async () => (await navigator.clipboard.readText()).includes('Trigo partido precocido (bulgur): 500 g - $35.00'));
    await sharedPage.getByRole('button', { name: 'Vista Previa', exact: true }).click();
    const preview = sharedPage.getByRole('dialog');
    await preview.getByRole('link', { name: 'Sinai Deli: bulgur Krinos, 1 kg' }).waitFor();
    await sharedPage.keyboard.press('Escape');
    await preview.waitFor({ state: 'hidden' });
    assert.equal(await sharedPage.getByRole('link', { name: 'Explorar recetas vegetales', exact: true }).getAttribute('href'), '/dishes-comparison');
    await sharedPage.getByRole('link', { name: 'Recetas según mi despensa', exact: true }).click();
    await sharedPage.getByRole('heading', { name: headings.get('/dishes-comparison').name, exact: true }).waitFor();
    assert.equal(new URL(sharedPage.url()).searchParams.get('despensa'), '1');
    const pantryFilter = sharedPage.getByRole('checkbox', { name: /ingrediente principal de mi lista/i });
    assert.equal(await pantryFilter.isChecked(), true);
    assert.equal(await sharedPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await pantryFilter.click();
    await sharedPage.waitForURL(url => !url.searchParams.has('despensa'));
    await sharedPage.getByRole('checkbox', { name: /ingrediente principal de mi lista/i, checked: false }).waitFor();
    await sharedPage.getByText('Principal: Tofu', { exact: true }).first().waitFor();
    assert.equal(new URL(sharedPage.url()).searchParams.has('despensa'), false);
    assert.equal(await sharedPage.getByText('Principal: Tofu', { exact: true }).count(), 2);
    // General access is preserved; removing the optional filter returns to it.
    await sharedPage.getByRole('heading', { name: headings.get('/dishes-comparison').name, exact: true }).waitFor();
    assert.equal(new URL(sharedPage.url()).pathname, '/dishes-comparison');
    console.log('Chromium: orientación de compra, fuente proporcional de bulgur, copia, vista previa y enlace de recetas verificados.');
    await sharedPage.getByText('Confirmar lo que tengo en casa (opcional)', { exact: true }).click();
    const availableTofu = sharedPage.getByRole('combobox', { name: 'Disponibilidad: Tofu firme' });
    assert.equal(await availableTofu.inputValue(), 'unknown');
    await availableTofu.selectOption('available');
    await sharedPage.getByText(/Revisar ingredientes frente a mi lista · Coincidencias exactas: 1/).first().waitFor();
    await sharedPage.getByText(/Revisar ingredientes frente a mi lista · Coincidencias exactas: 1/).first().click();
    await sharedPage.getByText('Producto confirmado por ti; cantidad sin comprobar.', { exact: true }).filter({ visible: true }).first().waitFor();
    assert.equal(await sharedPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await availableTofu.selectOption('missing');
    await sharedPage.getByText('Producto declarado como faltante.', { exact: true }).filter({ visible: true }).first().waitFor();
    await sharedPage.getByRole('button', { name: 'Borrar confirmaciones' }).click();
    assert.equal(await availableTofu.inputValue(), 'unknown');
    assert.deepEqual(await sharedPage.evaluate(() => JSON.parse(localStorage.getItem('nutrichilango-storage')).state.generatedPantry), generated);
    console.log('Chromium: confirmación voluntaria, faltante y borrado sin modificar lista de compras.');
    await reader.close();
    console.log('Chromium: enlace de despensa copiado y aplicado en otro perfil tras abrirlo y recargarlo.');

    assert.equal((await page.goto(unknown)).status(), 404);
    assert.equal(page.url(), unknown);
    await page.getByText('No encontrado', { exact: true }).waitFor();
    assert.equal(await page.locator('#root').count(), 0, 'La ruta desconocida no monta el SPA.');
    console.log('Chromium: URL desconocida 404 sin fallback del SPA.');
  }
} finally {
  try {
    await browser?.close();
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}





