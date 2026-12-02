# Decisiones técnicas

## Plataforma

- Se adopta Next.js con App Router y TypeScript para una aplicación web adecuada a Vercel.
- Motivo: soporte directo de Vercel, con el esqueleto estático primero y persistencia mediante Neon en una fase posterior.
- Estado: propuesta inicial; pendiente validación por el build real.

## Base de datos

- Neon PostgreSQL es la base de datos principal seleccionada para las fases de persistencia e integración.
- El esqueleto actual sigue siendo estático y no usa Neon.
- `DATABASE_URL` será necesaria cuando se implemente y pruebe la conexión.
- Para despliegues serverless, se prefiere la cadena pooled que Neon ofrece desde Console → Connect; la selección de driver y el esquema se resolverán al implementar.
- El plan Free consultado cuesta $0/mes y no requiere tarjeta; incluye límites de compute, almacenamiento y transferencia que deben vigilarse. Se registran valores y fecha en `docs/DATA_SOURCES.md`.
- No se habilitará un plan de pago sin autorización explícita.

## Alcance

- No habrá cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.
- Motivo: reducir riesgos, almacenamiento de datos personales y superficie de moderación.

## Datos

- No se introducirán datos políticos sin URL, fecha, licencia o fuente oficial verificable.
- Los datos reales se separarán de texto editorial y se conservará su procedencia.
- El modelo de registro normalizado requiere id, tipo, título, fecha y una referencia al manifiesto y registro original; su validación solo procede después de aprobar derechos, calidad, privacidad e ingestión. El validador es una salvaguarda estructural, no importa datos, no verifica afirmaciones y no sustituye la revisión humana.
- El validador de registros rechaza campos adicionales tanto en el registro como en su referencia de fuente. La lista mínima vigente es id, tipo, título, fecha y fuente (manifiesto, identificador original y URL); no se aceptan atributos personales u otros campos sin revisión explícita del modelo y la privacidad.
- La consulta rechaza identificadores normalizados duplicados aun cuando las referencias a filas originales sean distintas. Esto conserva identidad no ambigua de los registros aprobados en futuras publicaciones.
- El preflight local por lotes valida cada registro contra un único manifiesto aprobado, rechaza lotes vacíos y referencias/identificadores duplicados y solo informa el manifiesto y el conteo validado. No descarga, importa, persiste ni imprime registros; el manifiesto actual del candidato sigue bloqueado y no pasa esta validación.
- Para futuros archivos de origen aprobados, `npm run data:fingerprint -- --input <snapshot-local>` calcula SHA-256 y tamaño en bytes por streaming y devuelve solo el algoritmo, tamaño y digest. No consulta la fuente, imprime contenido ni cambia el manifiesto o su estado; además rechaza rutas `.env` y variantes. El fingerprint identifica bytes, pero no prueba origen, licencia, actualidad o seguridad.
- El manifiesto acepta opcionalmente un objeto `snapshot` con algoritmo `sha256`, digest hexadecimal de 64 caracteres, tamaño positivo hasta 32 MiB y fecha observada. El validador conserva esta evidencia técnica sin modificar estados de derechos, calidad, privacidad o ingestión.
- `npm run data:verify-snapshot -- --input <snapshot-local> --manifest <manifiesto.json>` enlaza el archivo local con metadatos ya registrados y verifica digest/tamaño por streaming. Un cambio del archivo falla la verificación; la salida no incluye ruta ni contenido de filas y no convierte el manifiesto bloqueado en aprobado.
- La lógica de consulta opera sobre registros ya normalizados en memoria, aplica filtros y límites explícitos y solo acepta manifiestos `completed` con `imported=true`. No crea una ruta pública, no conecta a una base de datos ni hace consultable el candidato actual mientras siga bloqueado.
- La ruta pública de consulta solo lee `data/published-records.mjs`, que contiene registros y manifiestos expresamente publicados. El registro empieza vacío y congelado; el tipo asociado solo admite manifiestos con derechos, calidad, privacidad e ingestión aprobados. No se descargan ni muestran candidatos bloqueados, y la página conserva enlaces de procedencia en cada resultado.
- La interfaz pública pagina los resultados locales en bloques de 20, conserva los filtros en los enlaces y limita el desplazamiento a 10.000 registros, consistente con la cota del helper. No hace consultas remotas y muestra cuándo se alcanza el límite.
- La vista individual `/consulta/[id]` reutiliza el modelo normalizado y solo encuentra registros en el conjunto publicado aprobado. IDs inválidos o inexistentes muestran 404; no hay datos de ejemplo ni enlaces construidos desde consultas externas.
- El filtro público por tipo deriva sus opciones exclusivamente de los registros aprobados ya publicados; no establece una taxonomía manual ni expone clases de registros sin respaldo. Los enlaces de paginación preservan este filtro.

## Primer candidato de datos

- Se documenta `mv2e-prx5`, “Divipole Elecciones Territoritoriales 2023 con georreferenciación”, atribuido por Datos.gov.co a Registraduría y marcado como oficial. La ficha declara CC BY-SA 4.0; al reutilizarla se debe atribuir, enlazar la licencia, indicar cambios y compartir adaptaciones bajo la misma licencia o una compatible.
- Se registra `sjwx-dr6n`, “DIRECTORIO DE SENADORES DE LA REPUBLICA”, atribuido al Senado de la República y marcado como oficial. El catálogo declara CC BY-SA 4.0, pero el manifiesto permanece bloqueado porque el conjunto incluye datos personales y de contacto, su calidad/actualidad no está aprobada y no existe una allowlist de publicación humana y legalmente revisada.
- Se registra `48i3-vuny`, asistencia de Representantes a sesiones plenarias, atribuido a la Cámara de Representantes y con licencia CC BY-SA 4.0 declarada. La ingestión minimizada está aprobada en estado estático: conserva nombre público, partido, departamento, fecha y categoría general, excluye excusas médicas/resoluciones y omite filas sin campos base. Se importaron 1.440 registros sin Neon ni llamadas por visita.
- El conjunto describe ubicaciones de votación de 2023, no resultados. El endpoint JSON público respondió sin autenticación a la consulta agregada del 2026-12-02; no se añade token ni clave.
- No importar/mapear todavía: la consulta agregada del API contó ocho filas con alguna coordenada fuera de los rangos geográficos válidos y los metadatos oficiales muestran valores extremos inválidos. Hay direcciones de instalaciones públicas y privadas y no se ha completado una revisión registro por registro de privacidad ni calidad.
- La herramienta local `npm run data:audit:coordinates` consulta una vez el endpoint oficial con una agregación fija de coordenadas fuera de rango. Solo devuelve el ID de la fuente, fecha de consulta y conteo; no descarga ni revela filas, no modifica el manifiesto y no equivale a aprobación de calidad o privacidad.
- `npm run data:check-source-metadata` consulta únicamente el catálogo oficial de `mv2e-prx5` y verifica que la licencia, entidad publicadora y permiso público no hayan cambiado respecto a la revisión registrada. No consulta filas, no verifica privacidad ni cambia estados de ingestión.
- `npm run data:check-source-schema -- --input <snapshot.json> --manifest <manifiesto.json>` exige una allowlist explícita y campos requeridos en el manifiesto, rechaza campos desconocidos o faltantes y solo devuelve conteos agregados. No trata el manifiesto actual como aprobado ni permite importar datos.
- Se conserva un manifiesto JSON bajo `data/manifests/` con fuente, derechos declarados, controles y estado de ingestión. El validador rechaza estados internos inconsistentes, pero no convierte por sí solo una fuente en aprobada para importar.
- Los manifiestos solo pueden usar `ready` o `completed` después de que derechos estén verificados y calidad/privacidad aprobadas; `completed` requiere `imported=true`. La validación reduce errores de estado, pero no sustituye la revisión ni implementa la ingestión.
- El portal pide conservar la fecha de actualización y prohíbe desnaturalizar o quitar metadatos; registrar la fecha de datos indicada por la ficha (2023-10-11). La marca CC no elimina posibles derechos de privacidad u otras restricciones.

## Variables de entorno

- El esqueleto no requiere credenciales.
- `.env` y `.env.local` se ignorarán.
- No se requiere `DATABASE_URL` para el código actual ni para desplegar el esqueleto estático.
- Al implementar la integración Neon, `DATABASE_URL` debe configurarse como secreto; nunca debe compartirse ni versionarse.
- No obtener credenciales de APIs políticas todavía; no se ha seleccionado el conjunto fuente y las consultas públicas Socrata pueden ser anónimas.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA` son nombres indicados por el usuario, pero ninguna referencia en el código los consume y no se ha verificado su servicio. No se consideran requisitos hasta confirmar una integración.
- Estado verificado: ninguna variable es necesaria para el código actual.

## Resumen editorial opcional con Gemini

- La asistencia se limita a un comando local que un editor ejecuta de forma explícita; no habrá endpoint, llamada por visita ni publicación automática.
- Modelo seleccionado: `gemini-3.1-flash-lite`, estable y de bajo costo para tareas cortas. Se usa una sola solicitud por evidencia nueva, un máximo de 1.600 caracteres de entrada y 80 tokens de salida; el resumen válido se cachea por hash del texto.
- El modelo solo recibe el fragmento revisado. La referencia se adjunta al resultado, no se envía al modelo. Toda respuesta queda como borrador para revisión humana y se descarta si no es una sola oración de hasta 180 caracteres.
- Se exige que el editor confirme que revisó fuente/evidencia, derechos y ausencia de contenido sensible, personal o confidencial. La comprobación de privacidad no puede automatizarse de forma fiable; elimina también nombres y contexto que permitan identificar a una persona.
- El nivel gratuito no cobra tokens según la tabla de precios consultada, pero Google puede usar entradas y salidas para mejorar sus productos y permitir revisión humana. No enviar información sensible, confidencial, personal o identificable.
- `GEMINI_API_KEY` es opcional, solo de uso local. `GEMINI_BILLING_MODE=free` es una confirmación humana de que el proyecto no tiene facturación activa; no altera ni verifica el nivel de Google. El código no implementa ni autoriza uso de pago.
- Los límites dependen del proyecto y pueden cambiar; no prometer una cuota fija. Verificar límites activos en AI Studio antes de operar.
- Los términos actuales exigen ser mayor de 18 y prohíben usar la API en un API Client dirigido a menores o probablemente accesible por ellos. El resumen no se integra al sitio público.
- Estado: herramienta local creada para preparación; existe un conjunto candidato, pero no hay fragmentos aprobados ni uso real hasta completar privacidad/calidad. No leer ni cambiar el `.env` real durante la implementación.

## Servicios

- Se evita cualquier servicio de pago.
- Vercel se trata únicamente como objetivo de despliegue gratuito posible; sus límites pueden cambiar y deben revisarse antes del despliegue.

## Licencias

- Las dependencias deben revisar su licencia antes de incorporar nuevas funcionalidades.
- El uso de proyectos open source será referencia técnica, no una copia de código no revisada.

## Metodología pública

- La interfaz pública explica cómo se revisan fuentes, derechos, calidad y privacidad antes de publicar datos.
- La página de metodología no convierte un manifiesto bloqueado en aprobado ni añade datos políticos sin procedencia.
- Las rutas inexistentes usan una página 404 local con opciones de recuperación; no exponen información política ni requieren configuración.
- El estado de despliegue se presenta públicamente como "No desplegar todavía" mientras falten componentes esenciales del MVP y no se complete su integración.
- El pie de página ofrece enlaces locales básicos y no introduce navegación externa ni configuración adicional.
- La preparación de despliegue aplica cabeceras de seguridad básicas: no crea políticas de autenticación, CSP compleja ni requiere variables de entorno.
- Los metadatos públicos usan el nombre y descripción del proyecto en español/Colombia. No se fijan URLs absolutas ni `metadataBase` hasta definir un dominio.
- `robots.txt` permite rutas públicas y no declara un sitemap absoluto. El dominio y el sitemap se incorporarán cuando se confirme el alojamiento.
