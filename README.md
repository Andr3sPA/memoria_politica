# Memoria Política

Memoria Política es un proyecto en formación para documentar y explorar información política colombiana con fuentes verificables.

El proyecto no publica datos políticos hasta comprobar su procedencia, fecha y condiciones de uso. No incluye cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.

## Estado

La ruta `/asistencia` publica 1.440 registros minimizados de sesiones plenarias, con búsqueda, filtros de fecha, estado, partido y departamento o circunscripción, detalle y páginas de 20 resultados. El detalle enlaza otras fechas publicadas con el mismo nombre y circunscripción. Lee el conjunto local de la Cámara de Representantes (`48i3-vuny`). La vista estática `/asistencia/sesiones` resume los conteos por fecha y estado y enlaza al listado filtrado. Desde allí se pueden descargar los registros publicados en CSV o JSON, con atribución y licencia CC BY-SA 4.0.

La ruta `/perfiles` publica 181 perfiles minimizados de representantes a la Cámara, con búsqueda local y atribución, licencia CC BY-SA 4.0 y adaptación documentadas. Solo incluye nombre, partido o movimiento y circunscripción; no publica datos de contacto. Este directorio es independiente de la consulta general `/consulta`.

Consulta `PLAN.md` para objetivos y fases, `PROGRESS.md` para avance y `docs/DATA_SOURCES.md` para fuentes.

La página `/fuentes` enlaza fuentes primarias y documenta sus condiciones. Se identificó un conjunto de puestos de votación de 2023 con licencia CC BY-SA 4.0, pero no se importaron sus filas: hay coordenadas fuera de rango y falta revisar la privacidad antes de crear mapas. La web no llama a modelos de IA. Hay una herramienta local, manual y opcional para preparar borradores con Gemini a partir de evidencia revisada.
Los candidatos de datos también pueden registrar su procedencia en `data/manifests/`. El manifiesto de `mv2e-prx5` muestra por qué sigue bloqueada la importación y puede validarse con `npm run data:validate -- --input data/manifests/mv2e-prx5.json`. El validador no descarga ni importa filas.

La auditoría opcional `npm run data:audit:coordinates` hace una sola consulta agregada al endpoint oficial para contar coordenadas fuera de rango. No descarga ni muestra filas, no requiere credenciales y no aprueba la calidad o privacidad del conjunto.

El esquema de registros normalizados se puede validar sin publicar datos con `npm run record:validate -- --record <registro.json> --manifest <manifiesto.json>`. Solo acepta registros ligados a un manifiesto con derechos, calidad, privacidad e ingestión aprobados. El comando no descarga ni importa datos; el candidato actual permanece bloqueado y no se incluye ningún registro político.

La función `queryPoliticalRecords` de `scripts/political-record-query.mjs` permite filtrar registros ya normalizados por texto, tipo y fechas, con límite y paginación acotados. Solo admite registros con manifiestos completados e importados; el registro general sigue vacío.

La ruta `/consulta` presenta la interfaz pública para buscar registros aprobados con filtros y paginación acotada. Lee únicamente `data/published-records.mjs`, que se mantiene vacío hasta que derechos, calidad y privacidad estén aprobados; no consulta fuentes externas ni muestra el conjunto candidato bloqueado.

## Desarrollo local

Requisitos:

- Node.js 20 o superior
- npm

Comandos:

```text
npm install
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run test:production
```

Los PR a `main` ejecutan pruebas, lint y el build de producción en GitHub Actions con Node.js 24. El build incluye la comprobación de TypeScript. Después, `npm run test:production` arranca el build localmente y comprueba por HTTP la portada, el resumen, las descargas y los metadatos de indexación. GitHub Actions usa un dominio de ejemplo para verificar el sitemap, `robots.txt` y las URLs canónicas. Si pruebas con un dominio local de ejemplo, usa el mismo valor de `VERCEL_PROJECT_PRODUCTION_URL` al compilar y al ejecutar la comprobación. El flujo usa la caché de npm y cancela las ejecuciones anteriores del mismo PR al recibir cambios.

En Vercel, el build genera `/sitemap.xml` y lo anuncia en `/robots.txt` cuando está disponible la variable de sistema `VERCEL_PROJECT_PRODUCTION_URL`. El sitemap incluye las páginas principales del dominio de producción, que también declaran su URL canónica sin parámetros de búsqueda. En un build sin ese dominio queda vacío y `robots.txt` omite el enlace.

## Neon PostgreSQL

Las páginas públicas y el build estático funcionan sin conexión a la base de datos. El endpoint dinámico `GET /api/asistencia` consulta hasta 50 registros minimizados (máximo 100) y responde con `database_not_configured` o `database_unavailable` cuando no puede consultar. No se conecta durante el build. Vercel puede reutilizar respuestas exitosas durante cinco minutos y servirlas hasta un minuto adicional mientras se actualizan. La caché cubre la URL sin parámetros y las variantes canónicas `?limit=1` a `?limit=100`. Si se envía `limit`, debe ser un único entero decimal entre 1 y 100, sin ceros a la izquierda. La consulta se cancela si excede 15 segundos o si el servidor detecta que se cerró la solicitud.

Para habilitarlo, configura `DATABASE_URL` en `.env.local` para desarrollo o como secreto del entorno del servidor. En el SQL Editor de Neon, aplica las migraciones en orden:

1. `db/migrations/0001_attendance_records.sql` crea la tabla.
2. `db/migrations/0002_attendance_order_index.sql` reemplaza el índice de fecha por uno que también cubre el orden por representante. Si la tabla ya existe con la primera migración aplicada, ejecuta solo la segunda. La creación del índice puede bloquear escrituras mientras se ejecuta.

Después, ejecuta `npm run db:seed-attendance` para cargar los registros minimizados ya publicados. El comando inserta solo filas nuevas y devuelve un conteo de filas insertadas y omitidas.

Ejecuta `npm run db:check-attendance` para verificar la conexión y el acceso de lectura a la tabla. El comando consulta como máximo una fila, devuelve solo un estado y termina la solicitud después de 15 segundos. `ready` indica que hay registros, `empty` que la tabla está vacía, y `migration_required` que falta la tabla. `not_configured` indica que falta `DATABASE_URL`, y `database_unavailable` agrupa fallos de conexión, permisos o esquema.

El endpoint es de lectura; no aplica migraciones ni importa datos automáticamente. La integración con Neon es opcional y no es requisito para generar o servir las páginas estáticas.

El usuario también indicó los nombres `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`; el código no los consume y su servicio/API de destino no está verificado. Están solo como placeholders comentados en `.env.example`; no los configures en Vercel hasta confirmar una integración que los use. Los comandos `npm run data:import-attendance` y `npm run data:import-profiles` actualizan publicaciones estáticas locales cuando el manifiesto está aprobado y el catálogo conserva su licencia, publicador y acceso público. El importador de perfiles solicita exclusivamente nombres, partido/movimiento y circunscripción; no usa Neon ni ejecuta solicitudes por visita.

Usa `npm run data:import-attendance -- --compare` para comparar la fuente actual con la publicación antes de actualizarla. El informe muestra conteos de registros agregados, retirados, con cambio de estado o con cambio de partido o circunscripción. El campo `statusTransitions` desglosa los cambios de estado por categoría anterior, categoría nueva y conteo. `statusChangesByDate` muestra cuántos registros cambiaron de estado en cada sesión afectada. Un registro puede contar en ambas categorías de cambio. El campo `sessionCoverage` cuenta las fechas de cada conjunto e identifica fechas nuevas y fechas publicadas que faltan en la entrada. También indica qué fechas presentes en ambos archivos tienen distintos conteos de registros. El modo de comparación conserva los archivos publicados y no imprime nombres ni el texto original de los estados. Puedes comparar sin red con `npm run data:import-attendance -- --compare --input snapshot.json`. Usa un archivo JSON de la fuente obtenida por un medio autorizado. El modo local incluye en `snapshot` el tamaño y la huella SHA-256 de los bytes analizados. La huella identifica el contenido del archivo. La procedencia debe verificarse por separado. Si la fuente omite una fecha previamente publicada, la actualización se detiene. Tras revisar el informe y confirmar una retirada intencional, puedes ejecutar `npm run data:import-attendance -- --allow-missing-sessions`.

### Gemini (herramienta local opcional)

El comando `npm run ai:summary -- --input <archivo.json>` genera un borrador de una oración desde una entrada revisada. Es una acción explícita de un editor, no se invoca por visitas, no es una ruta pública y no publica resultados automáticamente. Solo acepta URL HTTPS de `www.datos.gov.co`, requiere revisión declarada de evidencia, derechos y datos personales, y limita la evidencia a 1.600 caracteres. La referencia de origen se conserva aparte del texto enviado al modelo.

Para habilitarlo, establece `GEMINI_API_KEY` y `GEMINI_BILLING_MODE=free` en el entorno local solo después de comprobar en Google AI Studio y Google Cloud que el proyecto usa el nivel gratuito y no tiene facturación activa. Esta condición es una comprobación manual, no un bloqueo técnico de Google; no hay autorización para uso de pago. Si falta cualquiera de las variables o el modo no es `free`, el comando informa que Gemini está deshabilitado. Sin clave, la web y el resto del proyecto siguen funcionando.

Google indica que el contenido de uso gratuito puede utilizarse para mejorar sus productos y ser revisado por personas; no envíes información sensible, confidencial, personal o identificable. En la práctica, no envíes frases atribuidas a una persona ni texto que permita identificarla mediante el contexto. Toda respuesta queda marcada como `draft_for_human_review` y debe verificarse contra la fuente antes de publicarse. La caché solo guarda el resumen, queda en `.cache/gemini-summaries/` (ignorado por Git) y evita volver a solicitar el mismo texto.

No uses Gemini como API de la web pública: los términos exigen que el usuario tenga 18 años y prohíben ofrecer API Clients dirigidos a menores de 18 o probablemente usados por ellos. Modelo, precios, cuotas, manejo de datos y condiciones vigentes se detallan en `docs/DATA_SOURCES.md`.

## Fuentes y neutralidad

Las fuentes oficiales tienen prioridad. Toda incorporación futura debe conservar URL, fecha de consulta o descarga, entidad responsable y limitaciones conocidas. Las opiniones editoriales no reemplazan ni reinterpretan cifras oficiales.
