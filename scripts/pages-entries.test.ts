import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { build } from 'vite';
import { pagesEntries, pagesRoutes } from './pages-entries';

describe('Entradas estáticas de GitHub Pages', () => {
  it('cubre todas las rutas declaradas sin incluir el comodín', async () => {
    const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
    const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)]
      .map((match) => match[1]).filter((route) => route !== '/' && route !== '*');
    expect([...pagesRoutes].sort()).toEqual(routes.sort());
  });

  it('publica en el sitemap las mismas URLs canónicas sin prometer frecuencia', async () => {
    const xml = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
    const { document } = new JSDOM(xml, { contentType: 'application/xml' }).window;
    const origin = 'https://nutrichilango.izignamx.com';
    const urls = ['/', ...pagesRoutes.map((route) => route + '/')].map((route) => origin + route);
    expect(Array.from(document.querySelectorAll('url > loc'), loc => loc.textContent).sort()).toEqual(urls.sort());
    expect(document.querySelectorAll('changefreq')).toHaveLength(0);
  });

  it('genera el HTML construido para cada ruta y no crea un fallback 404', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'nutri-pages-'));
    try {
      const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
      await writeFile(path.join(root, 'index.html'), template.replace('/src/main.tsx', '/entry.js'));
      await mkdir(path.join(root, 'public'));
      await writeFile(path.join(root, 'public', 'CNAME'), await readFile(new URL('../public/CNAME', import.meta.url)));
      await writeFile(path.join(root, 'entry.js'), 'document.getElementById("root").textContent = "Entrada";');
      await build({ root, configFile: false, plugins: [pagesEntries()], logLevel: 'silent' });
      const output = path.join(root, 'dist');
      const entry = new JSDOM(await readFile(path.join(output, 'index.html'), 'utf8')).window.document;
      const moduleAsset = entry.querySelector('script[type="module"]')?.getAttribute('src');
      expect(moduleAsset).toMatch(/^\/assets\//);
      const origin = 'https://nutrichilango.izignamx.com';
      expect((await readFile(path.join(output, 'CNAME'), 'utf8')).trim()).toBe(new URL(origin).hostname);
      for (const route of ['/', ...pagesRoutes]) {
        const routeHtml = await readFile(path.join(output, route, 'index.html'), 'utf8');
        const { document } = new JSDOM(routeHtml).window;
        const expectedUrl = route === '/' ? origin + '/' : origin + route + '/';
        expect(document.doctype?.name).toBe('html');
        expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(expectedUrl);
        expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(expectedUrl);
        expect(document.querySelector('script[type="module"]')?.getAttribute('src')).toBe(moduleAsset);
        expect(document.querySelectorAll('#root')).toHaveLength(1);
        for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
          const content = document.head.querySelector(selector)?.getAttribute('content');
          expect(content).toMatch(/precios de referencia/i);
          expect(content).not.toMatch(/tiempo real|40%|duplica/i);
        }
      }
      expect((await readdir(output)).sort()).toEqual(['CNAME', 'assets', 'index.html', ...pagesRoutes.map((route) => route.slice(1))].sort());
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
