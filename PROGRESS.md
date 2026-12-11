# Progreso

## Estado actual

La web publica 1.440 registros minimizados de asistencia y 181 perfiles de representantes desde archivos estáticos del repositorio. La consulta política general sigue vacía; Neon es opcional para la API de asistencia y Gemini se usa solo desde la herramienta editorial local. Divipole y el directorio de senadores siguen bloqueados por revisión.

## Completado

- El directorio de fuentes valida búsquedas repetidas o de más de 120 caracteres antes de consultar el catálogo. Vincula el mensaje de error al campo y ofrece limpiar la búsqueda. La prueba HTTP cubre ambos errores y una búsqueda válida por identificador. Pasaron 110 pruebas, lint, TypeScript y el build de producción.

- La cabecera del rediseño (#110) conserva el acceso a Fuentes también en pantallas estrechas. Sus cuatro enlaces tienen un área táctil de al menos 44 px con el tamaño de fuente predeterminado, indican el foco del teclado y evitan la precarga automática de las consultas. La comprobación HTTP verifica los cuatro destinos dentro de la navegación principal. Pasaron 110 pruebas, lint, TypeScript y el build de producción. Chromium verificó los cuatro enlaces y la navegación por teclado a 320, 390 y 1440 px.

- `/consulta/[id]` encuentra registros aprobados aunque estén después del límite de paginación del listado. La búsqueda por identificador valida y filtra el conjunto completo de una vez; una prueba sintética comprueba un registro inmediatamente después del límite de offset.

- `/asistencia` ya no presenta una página sin coincidencias como si el número de página estuviera fuera de rango; el estado vacío conserva el mensaje correcto aunque la URL incluya `page` mayor que 1. El smoke HTTP de producción verifica la búsqueda sin coincidencias en `page=2`.

- `/asistencia` rechaza búsquedas de más de 120 caracteres en vez de truncarlas silenciosamente y mostrar resultados para un texto diferente. El smoke HTTP usa una búsqueda larga compuesta por un término que sí coincide y confirma el error sin resultados. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- La búsqueda de `/perfiles` ahora encuentra perfiles cuando todas las palabras aparecen en nombre, partido o circunscripción, aunque se introduzcan en otro orden. El smoke HTTP prueba una combinación de partido y nombre invertida. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- La paginación de `/asistencia` marca la página activa con `aria-current="page"`, de forma consistente con perfiles y consulta. El smoke HTTP verifica el indicador en la primera y última página. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- `/asistencia` ya no sustituye silenciosamente una página solicitada fuera de rango por la última: informa el total, oculta la página falsa y ofrece volver a la última página disponible conservando los filtros. La prueba HTTP de producción verifica ese caso. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- La paginación de `/perfiles` anuncia la página actual con `aria-current="page"` y el total de páginas; cuando el número solicitado está fuera de rango, no marca como actual una página inexistente. El smoke HTTP de producción verifica ambos casos. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- `/consulta` conserva un enlace accesible para limpiar la URL cuando los filtros repetidos no se pueden resumir, y evita afirmar que no hay filtros activos en ese estado inválido. La prueba HTTP de producción verifica la recuperación. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- `/perfiles` ahora oculta resultados y ofrece limpiar filtros cuando los parámetros son inválidos o repetidos, igual que las demás consultas públicas. La prueba HTTP de producción cubre búsquedas y páginas repetidas. Pasaron 106 pruebas, lint, typecheck, build, `npm run test:production` y `git diff --check`.

- Se verificó e integró el conjunto `5pt5-nxdp` mediante una consulta explícita de solo tres campos: nombres, partido/movimiento y circunscripción. La respuesta tuvo 362 filas de texto sin valores vacíos; las 181 filas adicionales eran copias exactas y se deduplicaron reproduciblemente. Un valor de afiliación con referencia legal se conserva literalmente y se explica en `/perfiles`. No se solicitaron ni guardaron datos de contacto; comisión quedó excluida por el mapeo ambiguo con oficina. La publicación estática incluye atribución y CC BY-SA 4.0. Pasaron `npm test` (105/105), lint, typecheck, build, `npm run test:production`, `git diff --check` y la validación del manifiesto.

- El importador rechaza y cancela respuestas que declaran un tamaño mayor de 32 MiB antes de leer el cuerpo; conserva el límite de lectura por flujo cuando falta o no es confiable el encabezado. Pasaron 99 pruebas, lint, TypeScript, build y `git diff --check`.

- El importador remoto interrumpe las respuestas de catálogo o datos que superen 32 MiB antes de interpretar el JSON. Reutiliza el tamaño máximo del lector local. Una respuesta simulada confirmó la cancelación al superar el límite. Pasaron 98 pruebas, lint, TypeScript, build y la comprobación HTTP.

- La comparación de asistencia indica cuántos registros cambiaron de estado en cada sesión afectada, con fechas y conteos agregados. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP.

- El importador detiene la actualización si la fuente omite una fecha publicada. Para una retirada verificada, el comando admite la opción explícita `--allow-missing-sessions`. Las pruebas simulan un lote incompleto, una actualización normal y una retirada deliberada. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP.

- La comparación de asistencia identifica las fechas compartidas cuyo número de registros cambió y muestra el conteo publicado y el de la entrada. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP. La prueba usa una sesión sintética con distinto número de filas y dos fechas sin correspondencia.

- El informe de comparación local incluye el tamaño y la huella SHA-256 de los mismos bytes que se analizaron. Esto permite reproducir una comparación identificando el archivo por su contenido. La prueba compara la huella con el comando independiente sobre un archivo sintético. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP.

- La comparación de asistencia informa cuántas fechas de sesión cubre cada conjunto, cuáles aparecen por primera vez y cuáles faltan en la entrada. Esto permite distinguir pérdidas de cobertura de cambios de estado. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP de producción. La prueba de comparación usa fechas sintéticas.

- El informe de comparación de asistencia desglosa los cambios por estado anterior y nuevo. Incluye únicamente categorías aprobadas y conteos agregados. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP de producción.

- La comparación de asistencia admite un snapshot JSON local sin acceso a red. Reutiliza el lector acotado de snapshots, conserva el manifiesto y la publicación, y devuelve solo conteos. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP. Se verificó por CLI con un archivo sintético.

- El importador admite `--compare` para contrastar la publicación con la fuente y mostrar solo conteos de altas, bajas y cambios de estado o agrupación. El modo de comparación no escribe archivos. Pasaron 97 pruebas, lint, TypeScript, build y la comprobación HTTP. La comparación con la fuente real sigue pendiente porque el entorno no pudo acceder a Datos.gov.co.

- Se corrigió la prioridad de «No asistió» al normalizar nuevas importaciones y se documentó cómo interpretar los estados de asistencia. La publicación existente queda pendiente de contrastar con la fuente original para verificar si contiene casos afectados. El entorno bloqueó el acceso a Datos.gov.co. Pasaron 96 pruebas, lint, TypeScript, el build y la comprobación HTTP.

- Los detalles de asistencia inexistentes ofrecen enlaces de recuperación al listado y al resumen de sesiones, y conservan la indicación de no indexar. Pasaron 96 pruebas, lint, TypeScript, build y la comprobación HTTP. En Chromium se verificaron ambos destinos por teclado.

- Se mantiene el esquema claro del sitio cuando el sistema prefiere modo oscuro para conservar el contraste. Los enlaces de detalle de asistencia incluyen el nombre y la fecha en su etiqueta accesible. Pasaron 96 pruebas, lint, TypeScript, build y la comprobación HTTP. En Chromium se verificaron el contraste del título y las etiquetas con preferencias clara y oscura.

- La paginación de asistencia permite saltar a la primera y a la última página sin perder filtros ni orden. Los accesos se muestran cuando permiten saltar más de una página. Pasaron 96 pruebas, lint, TypeScript, build y la comprobación HTTP de los enlaces con filtros.

- Las pruebas de cada PR verifican que la publicación de asistencia coincida con su manifiesto aprobado y que cada fila contenga solo los cinco campos permitidos y un estado válido. Los 1.440 registros pasaron el control. También pasaron 96 pruebas, lint, TypeScript, build y la comprobación HTTP de producción.

- El listado y el CSV filtrado consultan un índice en memoria cuando se selecciona una fecha exacta. Con el conjunto actual revisan hasta 180 registros de esa sesión en lugar de recorrer los 1.440. Pasaron 94 pruebas, lint, TypeScript, build y la comprobación HTTP de producción.

- El listado de asistencia muestra los conteos por estado de todas las coincidencias. Los estados con registros enlazan a la primera página con ese filtro y los demás criterios conservados. Pasaron 94 pruebas, lint, TypeScript, build y la comprobación HTTP. En Chromium móvil se verificaron los conteos, los ceros y la navegación por teclado.

- El listado y el CSV filtrado de asistencia admiten intervalos inclusivos por fecha, con uno o ambos extremos. La paginación conserva los límites y el formulario indica si el intervalo está invertido. Pasaron 94 pruebas, lint, TypeScript y build. Se verificaron los CSV por HTTP y la paginación y el retiro de un límite en Chromium móvil.

- La prueba HTTP de producción verifica `robots.txt`, el sitemap y las URLs canónicas. GitHub Actions usa un dominio de ejemplo para comprobar las ocho páginas y un detalle con parámetros de regreso. Pasaron las 94 pruebas, lint, TypeScript y los builds y comprobaciones HTTP con y sin dominio.

- El detalle de asistencia agrupa los registros locales por fecha y nombre al cargar el módulo. La búsqueda del detalle y de las fechas relacionadas se limita al grupo correspondiente. Pasaron 94 pruebas, lint, TypeScript, build y la comprobación HTTP ampliada para las fechas relacionadas.

- Los detalles de asistencia muestran un título con nombre y fecha y declaran su URL canónica cuando está configurado el dominio de producción. El parámetro de regreso se conserva para navegar, pero queda fuera de esa URL. Pasaron 94 pruebas, lint, TypeScript, build y la comprobación HTTP de producción. Se verificaron la URL canónica con un dominio de ejemplo y noindex para registros inexistentes.

- Las ocho páginas principales del sitemap declaran su URL canónica en el dominio de producción de Vercel. Las variantes de búsqueda y paginación apuntan a la página principal correspondiente. Se verificaron las ocho etiquetas por HTTP con un dominio de ejemplo y su ausencia en un build sin dominio. Pasaron 94 pruebas, lint, TypeScript, build y la comprobación HTTP de producción.

- Se añadió un sitemap estático para las páginas principales. Usa el dominio de producción que Vercel proporciona al build y se anuncia en `robots.txt` cuando ese dominio está disponible. Se verificaron ocho URLs con un dominio de ejemplo y la salida sin dominio. Pasaron 94 pruebas, lint, TypeScript, build y las pruebas HTTP de producción.

- El resumen de sesiones ofrece un JSON estático con los registros minimizados, la entidad publicadora, el catálogo, la licencia y la fecha de consulta. Pasaron 94 pruebas, lint, TypeScript, build y la verificación HTTP del enlace, las cabeceras y los registros.

- El listado permite descargar en CSV todas las coincidencias de los filtros activos. El listado y la descarga comparten la lógica de búsqueda y el archivo conserva la atribución y la licencia. Pasaron 94 pruebas, lint, TypeScript, build y la comprobación HTTP de producción, que verifica el enlace, todas las coincidencias y el rechazo de filtros repetidos.

- La validación de PR arranca el build de producción y comprueba por HTTP la portada, el resumen y las descargas CSV. Verifica los archivos por fecha, la descarga completa, su atribución y el 404 de una fecha inválida.

- Cada fecha del resumen de asistencia ofrece un CSV con los registros de esa sesión. La descarga conserva la fuente y la licencia, y se genera durante el build para las fechas publicadas. Se verificaron por HTTP los ocho archivos, la descarga completa, los enlaces y las respuestas 404. Pasaron 94 pruebas, lint, TypeScript y build.

- Los detalles abiertos desde el listado de asistencia ofrecen un enlace de regreso que conserva los filtros, el orden y la página. El contexto también se conserva al navegar entre fechas del detalle. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se comprobó el regreso con filtros y página, incluso después de abrir otra fecha.

- En el detalle de asistencia, el partido y la circunscripción enlazan al listado de la misma sesión con el criterio correspondiente aplicado. Pasaron 94 pruebas, lint, TypeScript y build. Chromium confirmó ambos enlaces por teclado y los filtros resultantes en móvil.

- El listado de asistencia incluye un filtro exacto de partido político con las etiquetas del conjunto publicado. Puede combinarse con los demás filtros y se conserva al paginar. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se verificaron la selección, la paginación, la combinación, el retiro y el rechazo de valores inválidos.

- El listado de asistencia muestra los filtros aplicados junto a los resultados. Permite quitar cada criterio y volver a la primera página conservando los demás en la URL. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se verificaron el retiro por teclado, la paginación y una búsqueda larga en móvil.

- El listado de asistencia permite mostrar primero las sesiones más recientes. La selección se conserva al paginar y el orden de publicación es el predeterminado. El orden alternativo se calcula una vez al cargar el módulo. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se verificaron el orden por defecto, el filtro combinado, la paginación, la limpieza y un valor inválido.

- La ficha de la Cámara de Representantes muestra el período cubierto por la asistencia y la fecha de consulta de la fuente, calculados a partir de la publicación local. El listado de asistencia enlaza directamente a esa ficha. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se comprobó el enlace y las tres fechas en móvil.

- El filtro de asistencia ofrece las fechas publicadas en orden descendente, con el mismo formato del resumen de sesiones. Los enlaces con una fecha válida sin datos conservan su estado vacío. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se verificaron las opciones, la paginación, la limpieza y los enlaces por fecha.

- El resumen de sesiones enlaza cada estado con registros al listado filtrado por fecha y estado. Los estados con cero registros se muestran como texto. Los enlaces no se precargan. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se verificaron las ocho fechas y la navegación por teclado al listado filtrado.

- El directorio de fuentes incluye la ficha de asistencia de la Cámara de Representantes, localizable por institución o identificador del conjunto. Enlaza el catálogo oficial, la licencia CC BY-SA 4.0 y los registros publicados. Pasaron 94 pruebas, lint, TypeScript y build. En Chromium se verificaron la búsqueda y el enlace al listado.

- La portada muestra la cobertura de la asistencia publicada y enlaza directamente al listado y al resumen por sesión. Los totales se calculan durante el build a partir del conjunto local. Pasaron 93 pruebas, lint, TypeScript y el build. Se verificaron los enlaces por teclado y la cobertura en Chromium móvil y escritorio.

- El importador valida que cada registro tenga una URL de detalle válida y única antes de actualizar la publicación. La suite confirmó que las 1.440 rutas publicadas son válidas y únicas. Pasaron 93 pruebas, lint, TypeScript y el build de producción.

- La API de asistencia rechaza límites repetidos o con formatos ambiguos antes de consultar Neon. El límite de tiempo de 15 segundos se comparte con el diagnóstico y la API propaga la cancelación de la solicitud HTTP. Pasaron 92 pruebas, lint, TypeScript y el build. Con Neon simulado se comprobaron por HTTP el rechazo de límites inválidos, la caché de respuestas exitosas y la cancelación por cierre o plazo cumplido.

- Se añadió `npm run db:check-attendance` para comprobar el acceso de lectura a Neon con una consulta de hasta una fila y devolver solo el estado de la tabla o la conexión. Se verificaron cinco estados con respuestas simuladas y pasaron 92 pruebas, lint, TypeScript y el build. La consulta remota quedó pendiente por un fallo de resolución DNS del entorno.

- Se añadió validación automática de los PR a `main` con Node.js 24, pruebas, lint y build de producción. El flujo usa permisos de lectura, caché de npm y cancela ejecuciones reemplazadas del mismo PR.

- El detalle de asistencia enlaza otras fechas con el mismo nombre y departamento o circunscripción, ordenadas de más reciente a más antigua. También enlaza el listado filtrado por la fecha actual y la ficha oficial de la fuente. Pasaron 92 pruebas, lint, TypeScript y el build de producción. En Chromium se comprobó el orden de las fechas, el detalle enlazado y el regreso al listado filtrado.

- Se añadió un filtro exacto de departamento o circunscripción en `/asistencia`, con opciones derivadas del conjunto publicado. Conserva las etiquetas de origen y se combina con la búsqueda, la fecha y el estado al paginar. Pasaron 91 pruebas, lint, TypeScript y el build de producción. En Chromium se verificaron la selección, la paginación, la combinación y limpieza de filtros, y el rechazo de valores desconocidos o repetidos.

- Se añadió una descarga CSV de los registros minimizados desde `/asistencia/sesiones`. Incluye cinco columnas públicas, UTF-8 y escape de valores para hojas de cálculo. Los enlaces de procedencia y licencia acompañan la descarga. El build confirma que la ruta es estática. Pasaron 91 pruebas, lint y TypeScript, y Chromium descargó por teclado el archivo con los 1.440 registros.

- El importador de asistencia exige el manifiesto aprobado y valida el catálogo antes de descargar filas. Rechaza descargas que superarían 5.000 filas y sustituye el archivo publicado solo después de preparar un lote válido. Las aprobaciones del manifiesto se conservan. Pasaron 90 pruebas, lint, TypeScript, el build y la validación del manifiesto vigente. Se probaron las respuestas del catálogo y de la descarga con datos de prueba.

- Se añadió `/asistencia/sesiones` con conteos por estado para las ocho fechas de sesión publicadas. Los conteos se calculan en el build a partir del conjunto local de 1.440 registros. Cada fecha enlaza al listado filtrado y la vista cita a la Cámara de Representantes y la licencia CC BY-SA 4.0. Pasaron las 89 pruebas, lint, TypeScript y build. Se verificaron los conteos, el diseño adaptable y la navegación filtrada en Chromium.

- Se paginó `/asistencia` a 20 resultados, con filtros conservados, un formulario adaptable y sin precarga de los enlaces del listado. La API opcional usa caché de Vercel para respuestas exitosas con URL canónica.

- Se publicó la ruta `/consulta` con búsqueda, rango de fechas y paginación acotada, alimentada solo por el registro local tipado de publicaciones aprobadas. El registro está vacío porque `mv2e-prx5` sigue bloqueado por calidad/privacidad; la página explica el estado sin inventar resultados y enlaza cada registro a su fuente si se aprueba su publicación. No se conectó una API ni base de datos a la ruta pública.
- Se añadió lógica local de consulta para registros normalizados, con búsqueda de texto sin distinguir tildes, filtro por tipo/rango de fechas y paginación acotada. Rechaza referencias sin manifiesto y manifiestos que no estén completados/importados. No contiene registros de producción.
- Se definió un esquema validable para registros normalizados: identificador, tipo, título, fecha y referencia a fuente/manifiesto. El validador exige un manifiesto aprobado en derechos, calidad, privacidad e ingestión, y restringe las referencias HTTPS al dominio de esa fuente. El comando valida registros locales sin acceder a APIs ni publicar contenido; no se añadieron datos reales. La página de estado mantiene explícito que aún no hay registros importados y que no se debe desplegar todavía.
- Validación de la interfaz pública de consulta: `npm test` (35/35), `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` aprobados. El build genera `/consulta` con renderizado parcial y no requiere variables nuevas; `.env` no se leyó ni modificó.
- Se añadió `npm run data:audit:coordinates`, una sola solicitud agregada al endpoint oficial para contar coordenadas fuera de rango. La verificación oficial del 2026-12-02 devolvió 8; la herramienta no descarga registros ni cambia la aprobación bloqueada de calidad/privacidad. No requiere credenciales.
- Validación de la auditoría: `npm test` (38/38), lint, typecheck, build y `git diff --check` aprobados; la ejecución real del comando devolvió un conteo agregado de 8. `.env` no se leyó ni modificó.
- La interfaz `/consulta` ahora expone la paginación ya disponible en la consulta local: 20 resultados por página, filtros preservados y tope de desplazamiento de 10.000; no genera peticiones externas ni agrega datos.
- La consulta pública permite filtrar por tipo usando únicamente los tipos presentes en el registro publicado aprobado; rechaza valores repetidos o no disponibles y conserva el tipo al paginar. El registro continúa vacío y no se agregó una taxonomía ni datos.
- Validación del filtro por tipo: `npm test` (38/38), `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` aprobados. `.env` no se leyó ni modificó; no se requieren variables nuevas.
- Validación de paginación: `npm test` (38/38), `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` aprobados. Se conservan el estado vacío y el tope de consulta existente.
- El validador del modelo ahora rechaza campos no declarados en registros normalizados y en referencias de fuente, para impedir que futuras importaciones acepten atributos personales no revisados. Añadidas pruebas para campos adicionales en ambos niveles; no se consultó la API externa ni se modificó `.env`.
- La consulta local rechaza IDs normalizados duplicados aun cuando las filas de origen sean distintas, evitando identidades ambiguas al cargar futuros registros aprobados. `npm test` pasa 40/40 y `git diff --check` pasa; lint/typecheck/build esperan la restauración de dependencias en curso. No se consultó ninguna fuente ni se modificó `.env`.
- Se añadió `npm run records:validate` como preflight manual de lotes JSON locales: exige un manifiesto aprobado, valida cada registro, rechaza listas vacías e identificadores o referencias duplicados y solo emite el manifiesto y el conteo. `npm test` pasa 45/45 y `git diff --check` pasa. Lint/typecheck/build esperan que termine la instalación compartida; faltan los ejecutables locales. No importa ni imprime filas; el manifiesto Divipole sigue bloqueado y no se usó para importar datos.
- Se añadió `npm run data:fingerprint` para calcular por streaming una huella SHA-256 y tamaño de un snapshot local, devolviendo solo el digest; rechaza archivos `.env` y no acredita fuente/licencia/calidad ni habilita ingestión. `npm test` pasa 48/48; `git diff --check`, chequeos de sintaxis de Node y parseo de `package.json` pasan. Lint/typecheck/build no pudieron ejecutarse: fallan con `eslint`, `tsc` y `next` no reconocidos, respectivamente; no se inició otra instalación de dependencias.
- Se amplió el validador de manifiestos con metadatos opcionales de snapshot (algoritmo SHA-256, digest, tamaño máximo de 32 MiB y fecha) sin importar filas ni modificar aprobaciones. Esta validación no prueba procedencia ni aprueba privacidad/calidad/derechos.
- Se añadió el chequeo local `npm run data:verify-snapshot` para comparar por streaming un snapshot con digest/tamaño registrados en su manifiesto. Rechaza cambios, metadatos ausentes y archivos `.env`, sin imprimir filas ni rutas ni aprobar ingestión.
- Se añadió `npm run data:check-source-metadata` para detectar cambios de licencia, publicador o acceso público en los metadatos oficiales de `mv2e-prx5` sin descargar filas ni aprobar derechos, calidad, privacidad o ingestión.
- Se añadió `npm run data:check-source-schema` para exigir una allowlist fuente explícita y campos requeridos antes de aceptar snapshots JSON. Rechaza campos desconocidos/faltantes sin imprimir valores ni aprobar el manifiesto actual.
- Se añadió el candidato oficial de perfiles `sjwx-dr6n` al directorio de procedencia y como manifiesto bloqueado. El catálogo atribuye el conjunto al Senado, declara CC BY-SA 4.0 y contiene 106 registros en metadatos históricos con nombres, partidos, comisiones y datos personales/contacto. No se importaron ni publicaron perfiles; calidad, privacidad e ingestión siguen bloqueadas.
- Se realizó la primera ingestión real minimizada de actividad legislativa con `48i3-vuny`: 1.440 registros públicos con nombre, partido, departamento, fecha y estado general. Se excluyeron textos médicos, resoluciones, filas incompletas y detalles sensibles. Los datos viven como publicación estática local y no requieren Neon ni llamadas externas por visita.
- Se añadió una vista individual accesible `/consulta/[id]` enlazada desde los resultados, basada exclusivamente en registros publicados aprobados. Devuelve 404 para IDs inválidos o inexistentes y no agrega datos simulados ni llamadas externas.
- Se añadió el esqueleto público `/perfiles`, limitado a registros publicados con `type=profile` y manifiestos completed/imported. Conserva búsqueda y estado vacío sin datos simulados, enlaces externos de fuente solo en registros reales o enlaces locales a consulta/fuentes.
- Se añadió un resumen accesible de filtros activos en `/consulta` y un enlace único para limpiar búsqueda, tipo, fechas y página sin hacer solicitudes externas.
- Se añadió filtro por fecha y detalle por representante/fecha en `/asistencia`, usando exclusivamente el dataset estático minimizado y enlaces CC BY-SA.

- Inspección del repositorio vacío.
- Verificación de Node.js disponible.
- Investigación inicial de fuentes oficiales gratuitas.
- Investigación inicial de proyectos open source y licencias relevantes.
- Esqueleto Next.js con TypeScript y Tailwind.
- Página pública inicial sin datos políticos inventados.
- `.gitignore`, `.env.example` y pruebas de protección de entorno.
- Aclaración de `.env.example`: ninguna variable requerida hoy; `DATABASE_URL` documentada como necesaria para la futura conexión Neon.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA` documentadas solo como placeholders comentados; no están consumidas ni verificadas.
- `npm test`: 4 pruebas aprobadas.
- `npm run lint`: aprobado.
- `npm run typecheck`: aprobado.
- `npm run build`: aprobado; rutas `/`, `/fuentes` y `/_not-found` generadas como estáticas.
- Ficha `/fuentes` con enlace y atribución al visor histórico de Registraduría; no copia cifras ni archivos.
- Conjunto Divipole 2023 (`mv2e-prx5`) atribuido a Registraduría y publicado en Datos.gov.co; metadatos declaran licencia CC BY-SA 4.0. El endpoint JSON respondió sin autenticación el 2026-12-01.
- Confirmado con consultas agregadas: 12.922 filas y ocho filas con latitud/longitud fuera de los límites geográficos; cifras fechadas al 2026-12-01, no publicadas como resultados electorales.
- Página `/fuentes` ampliada con licencia, atribución, endpoint, cobertura y advertencia de calidad/privacidad. No se copiaron filas.
- Investigación oficial de Gemini y diseño de herramienta editorial local/manual; el modelo seleccionado para textos breves es Gemini 3.1 Flash-Lite por sus precios publicados inferiores frente a Gemini 3.5 Flash-Lite.
- Herramienta interna en preparación: límites de evidencia/salida, cita separada, revisión obligatoria, caché de resúmenes y desactivación por defecto sin clave y confirmación del nivel gratuito.
- Se añadió un modelo/manifiesto local de procedencia para `mv2e-prx5`; aún no importa filas ni activa Neon.
- Se añadió navegación accesible por teclado con enlace de salto al contenido en las páginas actuales.
- El validador de procedencia ahora bloquea estados de ingestión `ready`/`completed` hasta que derechos, calidad y privacidad estén aprobados; exige `imported=true` para `completed` y tiene pruebas de aceptación/rechazo sin llamadas externas.
- Verificación de este cambio: `npm ci` completado; `npm test` (14/14), `npm run lint`, `npm run typecheck`, `npm run build` y `npm run data:validate -- --input data/manifests/mv2e-prx5.json` aprobados. Build estático generado para `/`, `/fuentes` y `/_not-found`. No se hicieron llamadas a APIs externas durante las pruebas o el build.
- Se añadió una página pública de metodología que explica cómo se clasifican fuentes, derechos, calidad y privacidad antes de publicar datos. Incluye enlaces desde inicio y `/fuentes`; la página no carga datos ni credenciales.
- Se añadió una página 404 personalizada y accesible con recuperación hacia inicio, fuentes y metodología. No requiere variables ni carga datos externos.
- Validación actual: `npm test` 16/16, `npm run lint`, `npm run typecheck` y `npm run build` aprobados. `.env` no cambió y no se agregaron requerimientos de variables.
- Se añadió una página 404 personalizada con enlace principal al contenido, navegación hacia inicio, fuentes y metodología, sin datos ni variables nuevas.
- Se añadió una página pública de estado del MVP que informa explícitamente las capacidades disponibles, los componentes pendientes y el estado de Vercel sin publicar datos ni secretos.
- Se añadió una navegación compartida en el pie de página para mantener acceso consistente a inicio, fuentes, metodología y estado.
- Validación de la navegación compartida: `npm test` 18/18, `npm run lint`, `npm run typecheck` y `npm run build` aprobados. No cambió el archivo real `.env` ni `.env.example`.
- Se añadieron cabeceras HTTP defensivas en Next.js para bloquear MIME sniffing, framing y permisos sensibles. Validación: `npm test` 19/19, lint, typecheck y build aprobados. `.env` y `.env.example` permanecieron sin cambios.
- Se añadieron metadatos públicos compartidos en español con título templado, Open Graph, Twitter y configuración de indexación, sin inventar dominio ni variables. Validación: `npm test` 20/20, lint, typecheck y build aprobados; `.env` y `.env.example` permanecieron sin cambios.
- Se añadió una política pública `robots.txt` que permite el rastreo de todas las rutas sin declarar dominios, sitemap absoluto ni variables nuevas. Validación: `npm test` 21/21, lint, typecheck y build aprobados; `.env` y `.env.example` permanecieron sin cambios.
- Se configuraron cabeceras HTTP defensivas para todas las rutas públicas: MIME sniffing bloqueado, política de referencia restrictiva, framing bloqueado y permisos sensibles deshabilitados.
- Se añadió búsqueda GET accesible en el directorio de `/fuentes`, limitada a los metadatos documentados, con coincidencia sin distinguir tildes y sin llamadas a APIs ni consulta de filas. El estado del MVP distingue este índice de fuentes de la futura consulta de registros políticos.
- Validación de la búsqueda: `npm test` 25/25, `npm run lint`, `npm run typecheck`, `npm run build` y `git diff --check` aprobados. `/fuentes` se prerenderiza como HTML estático con resultados dinámicos bajo streaming. `.env` no cambió y esta mejora no necesita variables nuevas.

## Pendiente

- Aclarar permisos de reutilización del archivo electoral concreto de Registraduría o seleccionar otro conjunto con licencia verificada.
- Verificar la conexión real a Neon PostgreSQL mediante `DATABASE_URL` si se habilita la API opcional.
- Implementar pipeline de procedencia.
- Mantener la consulta política general vacía hasta aprobar e integrar registros que cumplan su modelo de datos; `/perfiles` y `/asistencia` usan publicaciones estáticas independientes.
- No publicar datos de otros conjuntos hasta completar la revisión de fuente, derechos, calidad y privacidad e importar registros autorizados.
- Revisar por registro si las direcciones/coordenadas corresponden a espacios públicos o privados y documentar el fundamento para publicar campos y filas.
- Acordar y documentar un tratamiento reproducible y autorizado para las coordenadas inválidas; el conteo agregado no identifica registros ni permite inferir correcciones.
- Confirmar esquema y versión del snapshot obtenido por método autorizado, conservar trazabilidad y cumplir atribución y share-alike para adaptaciones antes de importar o mapear `mv2e-prx5`.
- Aclarar las condiciones de datos del nivel gratuito de Gemini; no enviar texto sensible, confidencial, personal o identificable. La confirmación de nivel sin facturación es manual y no la impone el código.
- Revisar por una persona cada borrador; no hay publicación automática ni uso de Gemini en rutas públicas.
