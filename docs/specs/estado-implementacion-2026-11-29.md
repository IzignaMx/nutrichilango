# Estado de implementación — 29 de noviembre de 2026

Revisión del roadmap [2026-11-27](2026-11-27-nutrichilango-evolucion.md) frente a main `e142e53dfe23346b2dd1680e5bdf07c287f0ef6a` (PR #75 integrado; auditoría real en main pendiente en el momento de redactar). No se modifica la clasificación, costos ni arquitectura en esta revisión. **Inicial** significa que existe un incremento funcional, no que todos los criterios de la fase estén satisfechos. **Parcial** significa que hay implementación y brechas explícitas. **Pendiente** significa que no se acreditó el resultado completo en el código revisado.

| ID | Estado | Evidencia vigente | Siguiente criterio verificable |
|---|---|---|---|
| NUT-001 | Parcial | [Contrato de integridad](NUT-001-integridad-catalogo.md), deuda histórica individualizada; contador y filtros #70 | Completar contrato de observación y coherencia entre vistas sin rellenar desconocidos; resolver deuda sólo con evidencia |
| NUT-002 | Parcial | [Costos caseros](NUT-002-costos-caseros.md), #57/#59/#71–74; 5 recetas anidadas con fuentes completas o parciales; 33/35 diferencias de platillos inicialmente registradas | Expandir referencias y contrastar costos y rendimientos también en `VeganRecipeModal`; no equiparar estimación histórica y costo actual |
| NUT-003 | Parcial | 103 Vitest + 5 Node en #75, 19 Python; PR y deploy independientes | Revisar PRs #35/#37/#39/#33 por separado, no fusionar versiones divergentes de archivos; paridad de checks en main |
| NUT-010 | Inicial | `mainIngredient.ts`, `mainIngredient.test.ts`, filtros por protagonista, #47; 35 recetas y claves por categoría/ID | Verificar aceptación con teclado y móvil en recorridos de filtros combinados |
| NUT-011 | Parcial | Búsqueda local por nombres e ingredientes, sinónimos léxicos curados, acentos y palabras completas; intersección con categoría, protagonista, dificultad y despensa; tiempo máximo declarado excluye esperas no cuantificadas; presupuesto histórico por porción usa redondeo visible | Exclusiones por equipos mencionados y técnicas derivadas de pasos no opcionales; no garantizan una lista exhaustiva ni alternativas; validar tareas de usuarios |
| NUT-012 | Parcial | `VeganRecipeModal.tsx` muestra porciones, ingredientes, instrucciones y costos históricos; `RecipeCostSources.tsx` sirve recetas anidadas del comparador de productos | Escalado proporcional 1–24 porciones en ficha vegetal, conserva estimaciones separadas, pasos originales, fracciones y aviso de rendimiento sin medir; PDF imprimible y texto copiable con cantidades elegidas, pasos originales, procedencia declarada y límites de evidencia; avisos parciales por menciones explícitas y revisión de compuestos, sin garantías de ausencia (NOM-051 como referencia de etiquetado); falta validar composición y alérgenos íntegros por receta, sustituciones verificadas; enlace individual categoría/ID y porciones, sin compartir despensa, abrible tras recargar; PDF agrupa pasos y cierre para evitar un último paso aislado; descripciones sin comparaciones nutricionales no demostradas |
| NUT-013 | Inicial | Guía con cuatro metas voluntarias: frijoles, tacos, costo histórico hasta $20 por porción y excluir mención de horno; enlaces con filtros iniciales editables, sin registro ni preferencias sensibles | Guía histórica alineada con filtros disponibles y límites de precios y referencias nutricionales; enlace a fuentes y despensa independientes. Falta verificar aceptación con participantes y ampliar metas sólo con evidencia |
| NUT-020 | Parcial | [Archivo QQP](NUT-020-archivo-profeco.md), cron único #66, caché exacta; #75 mejora diccionario/antigüedad | Confirmar cron real del 30/11; ampliar fuentes sólo tras validar licencia, unidades, canales y contratos |
| NUT-021 | Parcial, cuatro identidades publicadas | [Mapeo QQP](NUT-021-mapeo-profeco.md): #79 publicó 332 grupos exactos y fecha de consulta en un lote indivisible; moneda interpretada por documentación QQP | Verificar ejecución programada con caché; ampliar identidades conforme evidencia y mantener catálogo histórico separado |
| NUT-022 | Parcial | `shopping.ts` ofrece guías de búsqueda CDMX y referencias; mercados y tiendas en comparador | Fuentes de menudeo económico y elección manual de zona; separar CDMX/Edomex y precio de disponibilidad |
| NUT-023 | Parcial | [Cobertura](NUT-023-cobertura.md): 7 de 47 pares agrupados con ofertas comerciales vinculadas, cinco recetas anidadas al menos parcialmente documentadas | Expandir pares por evidencia y costo unitario/desembolso, sin afirmar mínimo de todo el mercado |
| NUT-024 | Inicial | [Promociones verificables](NUT-024-promociones-verificables.md), #55; no se muestran rebajas sin condiciones y vigencia | Incorporar promociones reales con enlaces y fechas, sin usar copia sin vigencia |
| NUT-030/031 | Inicial | [Despensa a recetas](NUT-030-031-despensa-recetas.md), #49/50; vínculos exactos y confirmación voluntaria, cantidad sin comprobar | Cantidades disponibles y faltantes normalizados con evidencia; básicos no vinculados, pruebas de tareas y restricciones |
| NUT-032 | Pendiente | No se acreditó menú de días ni carrito consolidado | Especificar reutilización de ingredientes, cantidades y sobrantes; sin prescripción dietética |
| NUT-040 | Parcial | Índice histórico y valores orientativos se conservan con avisos; no se acreditó método individual o revisión profesional | Sustituir afirmaciones no demostradas por metodología y fuentes por alimento/estado/porción; revisión profesional antes de afirmaciones clínicas |
| NUT-041 | Pendiente de validación | Guía existente, pero no se acreditó trazabilidad de todas las recomendaciones | Guías básicas de cocina, conservación y sustitución con fuentes primarias y revisión |
| NUT-042 | Pendiente | No se acreditó lista de hábitos voluntarios ni favoritos | Opt-in local, borrado sencillo y no inferir adopción |
| NUT-043 | Parcial | `DishComparisonCard.tsx` contiene índices y porcentajes históricos orientativos, sin metodología publicada por receta | Documentar límites de evaluación y unidades funcionales; no presentar porcentaje como medición |
| NUT-050 | Inicial | [Nómada](NUT-050-directorio-nomada.md) y primer negocio real #51 | Más registros verificados y filtros, canal de correcciones voluntarias |
| NUT-051 | Parcial | CI Chromium rutas directas, recarga, 404, despensa y filtros; corregido contador y exportación | Auditoría teclado, contraste, lectores de pantalla, móvil 360–430 px, red lenta y métricas LCP/INP/CLS |
| NUT-052 | Parcial | `pages-entries.ts`, sitemap, metadatos y rutas directas | Enlaces individuales de recetas por categoría/ID y porciones; metadatos por contenido verificable, no prometer ranking ni datos estructurados nutricionales sin evidencia |

## PR históricos (NUT-003)

- #39: diagnóstico aislado de PDF Blob/CSP; su descripción indica no fusionar. El actual exportador es pdfmake y la validación debe compararse con el comportamiento vigente antes de rescatar alguna prueba.
- #37: notificaciones de PDF/copia y pruebas del anterior exportador. Revisar sólo diferencias útiles frente a `PantryCreator.tsx` y exportación vigentes; no fusionar el diff antiguo en bloque.
- #35: actualizador histórico, registro de fuentes y cambio de enlace de despensa que retiraba funcionalidad; la nueva auditoría y los enlaces actuales son una solución distinta. Evaluar por separado el contrato de procedencia no integrado, sin retirar el enlace ni reactivar extracción histórica.
- #33: actualización agrupada (incluye cambio mayor Zod 3→4); no integrar directamente. Revalidar versiones y compatibilidad de API, pruebas y lockfile por lotes independientes.

## Próximos incrementos (orden recomendado)

1. P0: verificar el cron real y auditoría de #75, conservar barreras de procedencia. No duplicar cron.
2. P0: alinear workflow de producción con validaciones de PR (types y pruebas Node, permisos mínimos y verificación del árbol publicado); revisar dependencias y PR históricos por separado.
3. P1: NUT-011 búsqueda local por texto, acentos y sinónimos; preservar filtro protagonista, despensa, orden y estado vacío. Pruebas combinadas y navegador. Tiempo explícito y costo estimado implementados en el siguiente incremento; equipo y técnica por menciones explícitas de instrucciones, sin afirmar equipamiento exhaustivo.
4. P1: NUT-002/023/022 ampliar fuentes económicas de menudeo y diferenciar estado seco/cocido/variedad; costos parciales etiquetados en todas las superficies. NUT-012 cantidades, impresión y enlaces.
5. P1/P2: NUT-040/043 metodología de nutrientes/impacto; preservar históricos sin promover como evidencia. Después 013/032/041/042/050–052 por especificación propia y pruebas de usuario.

## Criterios y control

El estado de cada ítem se actualizará con el PR, pruebas y validación en producción correspondientes. No considerar finalizada una fase por presencia de un botón o documento, ni presentar la auditoría de precios como publicación automática. Las fuentes no verificadas, rendimientos no medidos, pruebas con participantes y revisión profesional quedan pendientes explícitos.
