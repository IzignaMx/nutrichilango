# Documentación de Flujos de Trabajo (GitHub Actions)

Los flujos de GitHub Actions están en `.github/workflows`. Comprueban la aplicación, publican el sitio y verifican el entorno del actualizador de precios.

---

## 1. Flujo de Despliegue (\`deploy.yml\`)

Este flujo de trabajo implementa las prácticas de Integración Continua (CI) y Despliegue Continuo (CD) para la aplicación web.

### 🎯 Objetivo General
Asegurar que cualquier código que llegue a producción pase por controles estrictos de calidad y publicar la aplicación automáticamente en GitHub Pages.

### ⚡ Disparadores (Triggers)
- **\`push\` a la rama \`main\`:** Se ejecuta automáticamente cada vez que se hace merge de un Pull Request o un push directo hacia la rama principal.

### ⚙️ Secuencia de Ejecución (Jobs)
Corre en un entorno \`ubuntu-24.04\` bajo Node.js versión 22. Comprende los siguientes pasos clave, con fallo temprano (si un paso falla, se detiene el despliegue):

1. **Checkout & Setup (\`actions/checkout@v4\`, \`actions/setup-node@v4\`):** Clona el repositorio y prepara Node 22 utilizando caché de \`npm\` para agilizar las descargas en futuras ejecuciones.
2. **Instalación de Dependencias:** Ejecuta \`npm ci\` (Clean Install), lo que asegura que las dependencias instaladas sean idénticas a las almacenadas en \`package-lock.json\`, fijando las versiones reproducibles de las dependencias; esto no garantiza ausencia de vulnerabilidades.
3. **Control de Calidad (Linting & Testing):**
   - Corre \`npm run lint\` (ESLint) para verificar estilos y convenciones estáticas en TypeScript/React.
   - Corre \`npm test\` (Vitest) para asegurar que la lógica de negocio, cálculos y reglas de integridad de datos pasen con éxito.
   - Ejecuta pruebas nativas Node de precios y TypeScript de ambos proyectos antes de desplegar.
4. **Construcción (Build):** Compila la aplicación de React y Vite hacia la carpeta \`dist\`.
5. **Despliegue (\`peaceiris/actions-gh-pages@v4\`):** Publica el contenido de la carpeta \`/dist\` en la rama \`gh-pages\` utilizando un token nativo de GitHub, lo cual hace que GitHub Pages sirva la última versión viva del sitio.

---

## 2. Auditoría semanal de fuentes (`profeco-archive-audit.yml`)

Cron único: lunes 12:23 UTC (06:23 CDMX); ejecución manual, push de cambios del lector y PR de cambios relevantes. Ubuntu 24.04, Python, límite de siete minutos, permisos de lectura. En PR se ejecutan fixtures sin consulta externa. En main se comprueban metadatos y diccionario, se intenta restaurar el resumen agregado por clave exacta y se descarga sólo cuando no hay resumen válido. Los artefactos `profeco-archive-evidence` y, en cron, `price-source-report` se conservan 14 días. El cron no publica precios. Un job separado, sólo en main y tras auditoría exitosa, publica únicamente el archivo de estado de consulta en gh-pages, y comparte concurrencia con el despliegue.

`weekly-update.yml` conserva auditoría de metadatos manual y pruebas de PR, sin programación duplicada. No ejecuta el extractor ni el actualizador anteriores. Ver [automatización de fuentes](fuentes-precios-automatizacion.md) y [NUT-021](specs/NUT-021-mapeo-profeco.md).

## 3. Verificación de rutas en PR (`pages-smoke.yml`)

En PR hacia `main`, ejecuta lint, Vitest, las pruebas nativas de precios y los dos proyectos TypeScript con
Ubuntu 24.04 y Node.js 22. Construye el sitio, comprueba que incluye `CNAME` y verifica en Chromium las
entradas directas y recargas de todas las rutas públicas, un HTTP 404 real y una comparación con sus
importes, precios normalizados y fechas de observación. Sirve el build local, no consulta tiendas ni despliega.
