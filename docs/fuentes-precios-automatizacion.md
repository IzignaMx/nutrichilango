# Automatización de fuentes de precios

## Estado actual: comprobación semanal sin escritura

GitHub Actions ejecuta el monitor de Profeco QQP los lunes a las 12:23 UTC (06:23 de Ciudad de México), o por ejecución manual. El runner estándar `ubuntu-24.04` no necesita Chromium, IP residencial, servidor propio, credenciales de tiendas ni servicios de pago para esta comprobación. El repositorio es público y GitHub documenta que los runners hospedados estándar son gratuitos en repositorios públicos ([facturación](https://docs.github.com/en/actions/concepts/billing-and-usage)). Los PR prueban el contrato local sin consultar servicios externos.

El monitor verifica metadatos y diccionario CSV (incluidas codificaciones), cobertura temporal, presencia de campos de identidad, y cabeceras del RAR anual correspondiente al último periodo. Registra URLs, hashes de los dos CSV, tamaño declarado, ETag, fecha declarada del archivo y antigüedad de su cobertura. El workflow programado también inspecciona el miembro de la última quincena cubierta; reutiliza el resumen agregado sólo cuando la huella exacta de fuente y lector coincide, sin descargar nuevamente el RAR. La auditoría en vivo conserva evidencia acotada; un acierto de caché conserva sólo resumen, no precios ni tiendas. El reporte JSON de Actions dura 14 días. Un fallo queda visible sin alterar el sitio, los precios o sus fechas. La fecha de modificación del archivo no es una fecha de observación.

Comprobado el 28 de noviembre de 2026 (run [46134108104](https://github.com/IzignaMx/nutrichilango/actions/runs/46134108104)): 17 pruebas Python, caché validada y descarga omitida; cobertura hasta el 31 de octubre de 2026, última modificación de los metadatos 25 de noviembre, tamaño declarado 74 665 761 bytes. Véase [evaluación de la descarga previa](precios-y-fechas.md).

## Publicación: todavía detenida

El extractor histórico no se ejecuta en Actions: puede atribuir a una sucursal precios de otra cadena, toma precios sin ligar celda/producto/presentación y acepta coincidencias insuficientes. No se reactiva esa ruta con sólo cambiar una bandera. Se conserva su código histórico para revisar las funcionalidades útiles, no como fuente fiable.

Ya se descarga el archivo oficial cuando cambia su huella, se confirma integridad mediante hash y lectura acotada, se validan filas y se conservan muestras exactas en artefacto. Próxima etapa: Crear mapeos revisados de producto, marca, variante, presentación, vendedor/sucursal y canal. Las observaciones incompatibles pasan a una cola de revisión, no al catálogo. El primer PR de datos debe contener pruebas de unidad, fecha, correspondencia y procedencia; las comprobaciones CI deben ejecutarse antes de publicar. No se requiere auto-merge ni un token personal. Un PR automatizado con GITHUB_TOKEN requiere revisar las políticas del repositorio y el disparo efectivo de las comprobaciones; no asumir que CI se lanzó.

La consulta informa la última fecha cubierta y su antigüedad en días. El umbral operativo de revisión de 45 días para esta fuente mensual no constituye una garantía ni SLA de Profeco; una cobertura antigua genera advertencia visible y mantiene la publicación detenida. La primera ejecución por cron posterior a la consolidación se espera el lunes 30 de noviembre; no confundir ejecuciones por push con una ejecución programada.

## Expansión por canal

- [Profeco QQP](https://datos.profeco.gob.mx/index.php): precios al público por establecimiento. Fuente prioritaria; promover datos sólo después de verificar identidad y fecha.
- [SNIIM, Secretaría de Economía](https://www.economia-sniim.gob.mx/analisis/Precios.asp): granos, semillas, frutas y hortalizas al **mayoreo**; útil para tendencias y compras de gran volumen. No sustituye cotizaciones minoristas ni atribuye precios a un comercio. Primero verificar formatos, condiciones y estabilidad de adquisición.
- Comercios especializados: enlaces directos y fuentes autorizadas por producto, presentación, moneda y canal; conservar por separado cotizaciones de venta en línea y precios en sucursal. No inferir existencias de una URL. Si no existe acceso autorizado o los datos son ambiguos, dejar pendiente la fuente.

No usar proxies, técnicas de ocultación ni runners personales para eludir restricciones de las fuentes. No mezclar promedios o precios de mayoreo con precios de venta al público ni convertir estimaciones de despensa en cotizaciones. El objetivo es cobertura verificable, no cantidad de precios.


## Estado público del runner (NUT-020, fecha de consulta)

El pie de página distingue última observación publicada (metadatos de catálogo), última consulta automática verificada (fecha de la consulta de metadatos del run exitoso, en hora CDMX), y fecha de cobertura de Profeco. Una consulta no renueva precios. El archivo `/price-audit-status.json` contiene sólo seis campos de estado, ninguna fila ni precio. Se deriva únicamente de reportes coherentes y completos de metadatos y archivo (o caché validada), con cero rechazos de sintaxis locales. Una ejecución fallida no avanza la fecha; ausencia, JSON inválido o red no disponible generan estado explícito sin afectar el catálogo.

El colector conserva `contents: read`. Un job separado en main, dependiente de su éxito, publica sólo ese JSON en gh-pages, con permiso de escritura limitado al job y commit no forzado. No escribe main, no crea PR ni publica importes. Valida el archivo, impide reemplazo por una consulta anterior y prepara sólo la ruta exacta. El despliegue normal preserva el estado validado y comparte un grupo de concurrencia con el publicador; un fallo conserva la última evidencia válida y no genera fecha actual ficticia. El cron queda único. La primera publicación se verifica en el dominio público; fecha de observación histórica y cobertura permanecen distintas. Las pruebas de navegador utilizan una respuesta sintética interceptada sólo en CI, no en el build.

## Publicación vinculada a la verificación

A partir de NUT-021 etapa 2c, el publicador sustituye el archivo de estado aislado por `profeco-published.json` que contiene, de manera indivisible, la consulta y las observaciones exactas aprobadas. El catálogo comparativo histórico no cambia; la sección de referencias Profeco publica los grupos completos sin conflictos. La fecha de verificación publicada coincide con la de consulta que respalda ese lote, nunca se falsifica la fecha de captura. La cobertura sigue siendo la declarada por el editor. Si no se puede publicar el lote, no avanzan las fechas públicas. La caché agregada se reutiliza sólo si coincide con las observaciones ya publicadas; de otro modo se vuelve a leer el archivo oficial. Se conserva el estado antiguo sólo para compatibilidad durante el despliegue.
