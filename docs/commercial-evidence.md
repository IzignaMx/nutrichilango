# Recopilación comercial
La recopilación no publica precios ni autoriza fuentes. Antes de consultar un comercio, revisar sus condiciones de acceso y robots.txt. No eludir bloqueos ni usar credenciales. Ejecutar manualmente en un entorno autorizado:
```sh
node scripts/collect-commercial-batch.mjs 5 .commercial-evidence
node scripts/review-commercial-offers.mjs observations.json
```
El lote realiza hasta cinco consultas de producto por defecto (máximo 100), secuencialmente, con dos segundos entre consultas y suspensión del dominio ante HTTP 403/429. El transporte puede reintentar una vez ante fallos transitorios. La caché local conserva el instante original de intento durante 24 horas, incluso ante fallos; no renueva fechas de observación. Los HTML recuperados se conservan por hash y los candidatos se guardan por ID. No subir HTML comercial al repositorio público. La caché no acredita vigencia ni sustituye la revisión de identidad, presentación, vendedor, precio, moneda, disponibilidad y evidencia de entrega en CDMX.
Los candidatos JSON-LD pueden estar desactualizados o corresponder a otro vendedor. Revisar contradicciones con la ficha visible, vigencia de promociones y rendimiento del fabricante. No construir observaciones copiando datos del catálogo. La salida del colector no es una entrada aprobada para el actualizador. La publicación automática permanece deshabilitada.

## Auditoría programada
El workflow `commercial-review.yml` se ejecuta los lunes a las 08:30 de Ciudad de México, o manualmente una vez disponible en la rama predeterminada. No consulta tiendas. Lee observaciones revisadas si existe `data/updates/commercial-observations.json`, ejecuta pruebas sintéticas y conserva el informe JSON durante 14 días. Sin archivo, informa cobertura no verificada. No tiene permisos de escritura ni despliegue. La presencia de una referencia de evidencia no acredita por sí sola su autenticidad; la revisión humana sigue siendo obligatoria.
