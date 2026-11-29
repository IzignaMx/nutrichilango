# Despliegue y Construcción - NutriChilango

Para detalles sobre la configuración del entorno local, consulta la [Guía de Desarrollo](docs/DEVELOPMENT_GUIDE.md).

## 🤖 Automatización con GitHub Actions (CI/CD)

NutriChilango utiliza **GitHub Actions** para automatizar el control de calidad y el despliegue a producción. Cada vez que realizas un `push` a la rama `main`, el pipeline ejecuta:

1. **Linting**: Verificación de estándares de código con ESLint.
2. **Pruebas**: Ejecución de tests unitarios con Vitest.
3. **Construcción**: Generación del bundle de producción optimizado.
4. **Despliegue**: Los archivos resultantes se suben automáticamente a la rama `gh-pages` para ser servidos por GitHub Pages.

### Permisos del repositorio

El workflow de despliegue declara `contents: write` para publicar en `gh-pages`. Los colectores de auditoría de precios declaran `contents: read` y no persisten credenciales; el job separado de publicación de estado en gh-pages tiene permiso de escritura, sin editar datos de precios ni main. No ampliar globalmente permisos de Actions sólo para la auditoría: comprobar las políticas del repositorio y mantener permisos mínimos por workflow. Verificar cualquier cambio de configuración antes de aplicarlo.

## 📦 Build de Producción Local

Si necesitas generar el build manualmente en tu máquina:

```bash
npm run build
```

## 🚀 Despliegue en GitHub Pages

Una vez que el pipeline ha creado la rama `gh-pages`:

1. Ve a **Settings > Pages**.
2. En **Build and deployment > Branch**, selecciona `gh-pages` y la carpeta `/(root)`.
3. Haz clic en **Save**.

## 🌐 Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto para desarrollo local:

```env
# Ejemplo de variables
VITE_APP_TITLE=NutriChilango
VITE_DEV_MODE=true
```

## 🔧 Configuración de TypeScript

El proyecto utiliza una configuración estricta para garantizar la integridad de los datos nutricionales. Consulta `tsconfig.json` para más detalles.
## Entradas directas y recargas en GitHub Pages

El plugin `scripts/pages-entries.ts` genera un `index.html` por cada ruta pública
conocida durante `npm run build`. Así GitHub Pages puede servir, por ejemplo,
`/emprendimientos/` y `/despensa/` sin depender de una navegación previa desde el
inicio. Una dirección sin barra final puede redirigir a la misma ruta con barra.
BrowserRouter conserva los enlaces limpios y los parámetros de consulta.
No se genera un `404.html` que convierta direcciones desconocidas en éxitos.
Las entradas, Open Graph y el sitemap usan la dirección canónica de cada ruta.

El archivo `public/CNAME` se copia a `dist/CNAME`. Consérvalo para que la
publicación desde la rama `gh-pages` no elimine la configuración del dominio
personalizado. Tras un despliegue autorizado, comprueba en el dominio público
que `/CNAME` conserva `nutrichilango.izignamx.com`, que una ruta directa abre y
recarga, y que una dirección desconocida responde 404.

Al agregar una ruta pública, actualizar `pagesRoutes` y el sitemap. La prueba contrasta esa lista con
las rutas de `App.tsx` y comprueba el HTML emitido por Vite. Para verificar el
resultado, servir `dist` con un servidor estático **sin fallback SPA** y comprobar
entrada directa y recarga, además de un 404 para una ruta inexistente.

## Entorno de la consulta semanal

El cron único vive en `.github/workflows/profeco-archive-audit.yml` (lunes 12:23 UTC / 06:23 CDMX), con ejecución manual y pruebas de PR. Usa Ubuntu 24.04 y Python, no Chromium ni npm. `weekly-update.yml` conserva consulta de metadatos manual y pruebas de PR, sin segundo cron.

Se comprueban metadatos y diccionario, cabeceras, huella exacta y resumen agregado en caché. Cuando no hay caché válida, se descarga el archivo oficial dentro de límites y se inspecciona el miembro de la última quincena cubierta. Los artefactos de evidencia viven 14 días y nunca modifican los precios publicados. El estado mínimo de consulta se publica en gh-pages sólo si el run es válido, conserva el último resultado y no cambia la fecha de observación del catálogo. La actualización de catálogo continúa pendiente de moneda, identidad, establecimiento, fecha y revisión de candidatos; no reactivar el extractor histórico ni aprobar escrituras por una bandera.

Después de cada cambio del lector, verificar un run real de main; después, verificar la siguiente ejecución por cron. Ver [automatización de fuentes](docs/fuentes-precios-automatizacion.md) y [NUT-021](docs/specs/NUT-021-mapeo-profeco.md).
