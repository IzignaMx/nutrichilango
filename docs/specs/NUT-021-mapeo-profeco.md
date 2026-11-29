# NUT-021: mapeo exacto y promoción controlada de observaciones

## Evidencia de partida

GitHub Actions 46123384165 verificó la quincena del 16 al 31 de octubre de 2026: 550,742 filas, 115,562 de CDMX, todas con sintaxis de fecha/precio y campos requeridos válidos, sin rechazos. Artefacto 15254546945, ligado al SHA de archivo/miembro. No son 115,562 precios únicos ni equivalencias con el catálogo. La información del programa QQP reporta importes en pesos en publicaciones de Profeco (https://www.gob.mx/profeco/prensa/profeco-encuentra-diferencia-de-precio-de-hasta-232-pesos-en-canasta-basica-del-paquete-contra-la-inflacion-y-la-carestia?idiom=es-MX); la descripción del CSV no explicita moneda. Antes de publicar, verificar contrato de moneda y documentar alcance.

## Etapa 1: inventario de identidades (solo diagnóstico)

Busca etiquetas exactas normalizadas de productos básicos relevantes para despensa y comparaciones, sin coincidencia por substring. Conserva agrupaciones crudas de producto, marca y presentación con conteos de filas, no de tiendas ni ofertas únicas; cinco ejemplos por etiqueta y hasta 8,192 identidades distintas. Las etiquetas son hipótesis de exploración, no mapeos ni declaraciones de veganismo. Ausencia de coincidencias no demuestra que el archivo carezca de productos equivalentes. No contiene precios, direcciones ni cambios al catálogo. La ejecución de CI verifica el contrato de la fuente sin escritura.

## Etapa 2: identidad y equivalencia

- Aprobar una tabla versionada por variante de destino, cada correspondencia exacta de producto, marca, presentación y, para una tienda preexistente, cadena, nombre comercial, dirección, entidad y alcaldía. No asignar a una tienda por coincidencia parcial; no inferir que cualquier bebida con soya es vegana.
- Normalizar cantidades a g/ml/pieza únicamente con expresión no ambigua; distinguir venta a granel, peso variable y rendimiento preparado. Conservar presentación observada y fuente.
- Tratar la fecha de captura como fecha histórica, no como vigencia ni consulta. Si la fuente no declara moneda, conservar la observación en cuarentena hasta evidenciarla.
- Agrupar por identidad exacta y establecimiento + fecha; colapsar duplicados idénticos, reportar conflictos de importe, no seleccionar arbitrariamente. No usar observaciones caducas como promociones vigentes.
- Generar diff revisable sin editar automáticamente el catálogo hasta verificar equivalencias, cobertura, prevalencia de rechazos, y comparación de base/fecha. Mantener observaciones anteriores y trazabilidad al archivo/miembro/registro.

## Etapa 3: actualización eficiente y reversible

Cachear solo reporte auditado (ETag, cobertura, hash de diccionario y versión de lector; no precios publicados), no procesar archivo idéntico salvo cambio de contrato o código. Verificar ETag de descarga, usar límites, un runner por ejecución, permisos mínimos y artefactos de corta retención. No activar la descarga programada hasta que estas etapas pasen CI y auditoría real; no dar permisos de escritura a la inspección.

## Etapa 2a: candidatos exactos obtenidos del archivo

Run 46123794614, artefacto 15254334495: el inventario confirmó 1,415 filas de Frijol (40 identidades), 294 de Lenteja (6), 114 de Garbanzo (2), 16 de Soya texturizada (1) y 336 de Vinagre (5). No fueron halladas las etiquetas exactas LECHE, BEBIDA DE SOYA, TOFU ni TEMPEH; no implica ausencia de otras etiquetas. La prueba de mapeo acotada utiliza las cuatro identidades crudas observadas:

| Producto / Marca / Presentación | Candidato destino | Base |
|---|---|---|
| Vinagre / Clemente Jacques / Botella 1 Lt. Blanco Alcohol Cana | Ingrediente de tofu casero, referencia comercial existente walmart-cj-vinegar-1l | 1000 ml |
| Soya / S/M / 1 Kg. Granel. Sin Sabor (texturizada) | Despensa pro-003 (presentación distinta, no reemplaza el estimado) | 1000 g a granel |
| Garbanzo / Verde Valle / Bolsa 500 Gr. | Despensa leg-003 | 500 g |
| Frijol / Verde Valle / Bolsa 900 Gr. Pinto | Despensa leg-005 | 900 g |

Se contrastó el candidato de vinagre con la ficha comercial ya documentada (https://kiosco.www.walmart.com.mx/ip/vinagre-blanco-clemente-jacques-de-alcohol-de-cana-1-l/00750105247501?classType=REGULAR). Es equivalencia de producto/presentación, no de canal, tienda, fecha o disponibilidad. No se atribuyen observaciones QQP a esa sucursal ni se mezclan con consulta en línea.

Cada observación candidata se agrupa por la identidad exacta + cadena, nombre comercial, dirección, entidad, alcaldía y fecha de captura. Importe Decimal igual se deduplica; diferencias para la misma clave quedan en conflicto y se excluyen de ejemplos. Cualquier falta de identidad o precisión mayor a dos decimales se descarta del conjunto candidato. Se conservan hasta cinco ejemplos de grupos no conflictivos por candidato en el artefacto (sin imprimirse en logs). El reporte no acredita moneda ni vigencia actual y nunca autoriza escribir precios. La etapa necesita verificar fuente real, revisar mapeo a tienda y evidencia monetaria antes de promociones a catálogo.

## Etapa 3a: caché explícita de auditoría

La fuente real del run 46124593224, artefacto 15255256655, produjo 332 grupos exactos de tienda+fecha para los cuatro candidatos (113 vinagre, 16 soya texturizada, 94 garbanzo, 109 frijol pinto); cero duplicados y conflictos en esos candidatos, fecha máxima 30 de octubre. Moneda y publicación siguen sin verificar. El lector no escribe catálogo.

La caché de GitHub Actions guarda únicamente un resumen agregado sin muestras, nombres de tiendas, direcciones, importes ni datos de productos. Se limita a main y una clave exacta e inmutable derivada de ETag fuerte, URL, tamaño, cobertura y hashes de metadatos/diccionario/lectores. Sin ETag fuerte, sin auditoría completa de CDMX o con datos rechazados, no se reutiliza. Al restaurar, se comprueban clave, esquema, URL, fecha, hashes y contadores; un fallo de caché obliga a una auditoría en vivo. Se preserva fecha original de auditoría, y se indica ausencia de evidencias crudas en el artefacto restaurado. No se habilita todavía el cron de descarga; primero se verificará el comportamiento real de la caché. 

## Visibilidad de ejecución

El run 46125141722 verificó una falta de caché, auditoría en vivo y guardado del resumen de 649 bytes; el archivo anual pesa 74,665,761 bytes. El resumen de GitHub Actions distingue reutilización validada, auditoría en vivo o fallo, además de elegibilidad de guardado (no implica escritura exitosa). La siguiente ejecución de main con la misma huella debe demostrar reutilización real sin descargar el archivo. No se activa cron ni publicación en este incremento.

## Etapa 3b: auditoría periódica consolidada

El run 46132583584, job 140940791221, recuperó los 649 bytes con la misma clave, validó el resumen y omitió la descarga anual; artefacto 15258701183. Todos los checks de main finalizaron correctamente. Se traslada la programación existente (lunes 12:23 UTC, 06:23 CDMX) de weekly-update.yml a profeco-archive-audit.yml, una sola ejecución semanal, manteniendo la auditoría antigua bajo demanda y pruebas de PR. La nueva ejecución incluye las mismas verificaciones de metadatos y preserva el artefacto price-source-report además del informe completo o resumen reutilizado. Solo descarga si cambió fuente/contrato/lector o no hay caché válida. No concede permisos de escritura ni publica precios; la promoción controlada de datos continúa pendiente. Primera ejecución programada posterior al cambio: lunes 30 de noviembre de 2026.

## Etapa 2b: primera publicación histórica revisada

Se publican los 20 registros explícitos del artefacto 15296772569 (run 46228401086), cinco por identidad, no los 332 grupos completos. Se conservan producto, marca, presentación, cadena, sucursal, domicilio, alcaldía, fecha, importe, número de registro y SHA del archivo/miembro. La interpretación MXN se documenta con la publicación oficial QQP sobre precios de frijol y arroz en pesos (https://www.gob.mx/profeco/prensa/quien-es-quien-en-los-precios-del-frijol-negro-y-el-arroz?idiom=es-MX); no es un campo explícito del CSV. No se infieren vigencias, stock, promociones ni equivalencia con una sucursal del catálogo. Se muestran en Fuentes de Datos con enlace desde despensa, conservando estimados y fechas del catálogo anterior. El resto de grupos requiere evidencia por registro y revisión antes de publicación.

## Etapa 2c: verificación y publicación vinculadas

Las cuatro identidades exactas aprobadas se publican en un único archivo `profeco-published.json` con el estado de auditoría y todos los grupos no conflictivos del periodo. No se actualizan estimados del catálogo comparativo. Se rechaza el lote si falta cualquier identidad, hay conflicto, rechazo de sintaxis, cobertura fuera de ventana, presentación distinta o evidencia incompleta. Una caché sólo puede reutilizarse si el archivo publicado corresponde exactamente al archivo y miembro auditados; si falta, se repite la lectura en vivo. El footer muestra la fecha del lote verificado publicado y la consulta que lo respalda, ambas derivadas del mismo archivo, más la cobertura del editor. Las fechas individuales de captura se conservan. Se reutiliza el bloqueo de publicación de Pages y el despliegue normal preserva el archivo. El lote histórico inicial de 20 registros permanece como respaldo sin inventar fecha automática.
