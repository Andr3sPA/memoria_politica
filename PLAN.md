# Plan inicial de desarrollo

## Objetivo

Crear una plataforma pública de memoria política colombiana, neutral y verificable, que permita consultar hechos políticos con su fuente, fecha y contexto. No se implementarán perfiles de visitantes, comentarios, autenticación ni contenido aportado por usuarios.

## Alcance inicial

- Esqueleto web desplegable en Vercel.
- Contenido estático y navegación informativa.
- Preparación para consumir datos abiertos oficiales sin publicar cifras no verificadas.
- Diseño accesible, responsable y ligero.

## Fuera de alcance por ahora

- Datos políticos cargados manualmente sin fuente verificable.
- Integraciones de pago sin autorización explícita.
- Comentarios, cuentas, sesiones, moderación o perfiles públicos.
- Scraping sin autorización, términos claros o estrategia de actualización.

## Arquitectura inicial

- Next.js con App Router y React.
- TypeScript y CSS.
- Contenido inicial estático.
- Neon PostgreSQL seleccionado como base de datos principal para la fase de integración.
- Las páginas públicas usan datos locales; la API opcional de asistencia consulta Neon en ejecución.
- Importación futura por pipelines reproducibles desde fuentes oficiales.
- Separación explícita entre datos originales, normalizados y publicaciones.
- Herramienta local y manual para borradores editoriales de una oración, con evidencia y derechos verificados; nunca integrada a vistas públicas ni a publicación automática.

## Fuentes priorizadas

1. Portal Nacional de Datos Abiertos de Colombia: datos abiertos publicados por entidades públicas.
2. Registraduría Nacional: resultados electorales históricos y descargas oficiales.
3. Congreso Visible, Universidad de los Andes: seguimiento académico independiente del Congreso.
4. Datos.gov.co: catálogo institucional y metadatos de conjuntos públicos.

Las fuentes, licencias individuales de conjuntos, enlaces, fechas de consulta y limitaciones se mantienen en `docs/DATA_SOURCES.md`.

## Referencias open source consideradas

- `dfmarulanda/elecciones-abiertas-colombia`: referencia de trazabilidad, separación entre preconteo y escrutinio y licencias; se utiliza solo como patrón técnico, no se copia ni se integra código sin revisión.
- Next.js: MIT; framework base para el esqueleto.

## Fases

### Fase 1: Fundación

- Confirmar estructura y herramientas disponibles.
- Crear esqueleto Next.js.
- Añadir protección segura de variables locales.
- Publicar el modelo documental del proyecto.

### Fase 2: Modelo de datos y procedencia

- Definir esquemas para fuentes, registros políticos, periodos y referencias.
- Mantener una lista explícita de campos permitidos en registros normalizados y sus referencias; rechazar atributos no revisados para evitar incorporar información personal por accidente.
- Exigir que cada identificador normalizado sea único en el conjunto publicado antes de habilitar consulta.
- Mantener un manifiesto JSON validado por código para fuente, derechos, calidad, privacidad y estado de ingestión.
- Validar registros normalizados contra un manifiesto aprobado, con fecha, tipo y referencia al registro de origen.
- Validar lotes locales completos de registros antes de cualquier persistencia, rechazando referencias o identificadores duplicados y sin emitir el contenido del lote.
- Calcular una huella SHA-256 reproducible de snapshots locales para registrar su versión sin exponer filas; el fingerprint no aprueba derechos, calidad, privacidad ni ingestión.
- Registrar opcionalmente en el manifiesto la huella SHA-256, tamaño, fecha y algoritmo de un snapshot autorizado; su presencia es evidencia técnica y no modifica derechos, calidad, privacidad ni ingestión.
- Verificar contra el manifiesto que un snapshot local conserva el digest SHA-256 y el tamaño registrados, sin imprimir filas ni rutas ni aprobar ingestión.
- Permitir estados `ready` o `completed` solo cuando derechos, calidad y privacidad estén aprobados; `completed` debe corresponder a datos importados.
- El manifiesto no reemplaza la revisión humana ni permite importar datos por sí solo.
- Conectar Neon PostgreSQL con `DATABASE_URL` y aplicar migraciones/esquema.
- Documentar versión, URL, fecha de descarga y estado de cada dato.
- Añadir validaciones y pruebas de integridad.

### Fase 3: Primera fuente real

- Candidato identificado: conjunto oficial de puestos de votación territoriales 2023 de Registraduría en Datos.gov.co (`mv2e-prx5`), con licencia CC BY-SA 4.0 declarada.
- Candidato identificado para perfiles: “DIRECTORIO DE SENADORES DE LA REPUBLICA” (`sjwx-dr6n`), atribuido al Senado y con licencia CC BY-SA 4.0 declarada. Sigue bloqueado: contiene datos personales e información de contacto que requieren revisión de privacidad, y su actualización de datos debe confirmarse antes de importar perfiles.
- Candidato adicional para perfiles: [“REPRESENTANTES PERIODO 2026 - 2027” (`5pt5-nxdp`)](https://www.datos.gov.co/d/5pt5-nxdp), publicado por la Cámara de Representantes y con licencia CC BY-SA 4.0 declarada. Los metadatos oficiales revisados el 2026-12-07 reportan actualización el 2026-11-11 y frecuencia anual; describen partido/movimiento, comisión, circunscripción, oficina, teléfono y correo electrónico. Algunos pares `displayName`/`fieldName` parecen no corresponder (por ejemplo, `CORREO` → `circunscripcion` y `OFICINA` → `comision_const`); podrían ser etiquetas renombradas o alias, por lo que es una alerta que debe verificarse contra el esquema real, no evidencia concluyente de corrupción. El candidato queda bloqueado y no aprobado para perfiles, publicación ni ingestión hasta verificar el esquema y definir revisión de privacidad y minimización de los datos de contacto. No se consultaron filas.
- Primera integración real aprobada para actividad legislativa: asistencia de Representantes a sesiones plenarias (`48i3-vuny`), atribuido a la Cámara y con licencia CC BY-SA 4.0 declarada. El importador minimiza a nombre público, partido, departamento, fecha y estado general; excluye textos médicos/resoluciones y omite filas incompletas. Se importaron 1.440 registros estáticos sin Neon ni llamadas por visita.
- Validar calidad de coordenadas, esquema completo y privacidad antes de importar; la auditoría agregada del 2026-12-02 volvió a encontrar ocho filas con coordenadas fuera de rango.
- Incorporar un pipeline pequeño y reproducible.
- Usar una auditoría agregada local y acotada para seguir el conteo de coordenadas inválidas sin descargar filas; esto no reemplaza la revisión registro por registro.
- Comprobar explícitamente con el catálogo que licencia declarada, publicador y acceso público no hayan cambiado antes de cualquier integración futura; esta comprobación no descarga filas ni aprueba privacidad o calidad.
- Validar que los campos de un snapshot JSON estén incluidos en una lista revisada `sourceFields.allowed` y que los campos `required` existan en cada registro; rechazar campos nuevos sin emitir valores ni aprobar ingestión.
- Mostrar únicamente datos comprobados.
- No importar archivos del visor de Registraduría hasta confirmar condiciones de reutilización para el conjunto concreto.

### Paso seguro mientras se verifica la fuente

- Publicar una ficha enlazada a la fuente oficial, con formatos declarados, atribución requerida y estado de revisión.
- No copiar ni redistribuir archivos cuya licencia de reutilización no esté clara.

### Fase 4: Interfaz pública

- Implementar listado, búsqueda y detalle.
- Permitir buscar en el directorio por metadatos de fuente; mantener explícito que no equivale a consultar registros políticos.
- Añadir una lógica local de consulta con filtros y paginación acotada; exponerla públicamente solo cuando haya registros importados con manifiestos completados.
- Publicar la ruta `/consulta` con búsqueda por texto, tipo y fechas, paginación acotada y un estado vacío hasta que haya registros autorizados con procedencia visible. El filtro por tipo solo ofrece valores derivados del registro publicado aprobado. (Implementado; el registro de publicaciones sigue vacío.)
- Añadir una vista individual `/consulta/[id]` que encuentre el registro exclusivamente en publicaciones aprobadas y use 404 cuando no exista. Mostrar fuente, fecha, identificador de origen y enlace al registro original sin datos simulados ni llamadas externas.
- Resumir los filtros activos de `/consulta` en texto accesible y ofrecer un enlace único para limpiar consulta, tipo, fechas y página.
- Implementar `/perfiles` como directorio público vacío de perfiles aprobados, con búsqueda local, estado vacío y enlaces a consulta/fuentes; no crear datos simulados ni consumir APIs por visita.
- Permitir filtrar `/asistencia` por fecha y abrir el detalle de una asistencia por representante y fecha usando exclusivamente los registros minimizados publicados.
- Ofrecer una vista estática de conteos de asistencia por fecha de sesión y estado, enlazada al listado filtrado.
- Mostrar siempre fuente y fecha.
- Añadir pruebas de accesibilidad y navegación.
- Mantener enlace de salto al contenido, objetivo enfocable y estilos visibles de foco.
- Publicar una página de metodología que explique las etapas de procedencia, revisión y publicación sin incorporar datos por sí misma.
- Proveer una página 404 accesible que recupere navegación hacia inicio, fuentes y metodología.
- Mantener una página pública de estado que distinga estructura disponible, integración pendiente y preparación de despliegue.
- Mantener navegación pública compartida en el pie de página hacia inicio, fuentes, metodología y estado.

### Fase 5: Preparación de despliegue

- Ejecutar lint, pruebas y build.
- Confirmar variables necesarias.
- Preparar revisión del PR hacia `main`.
- Aplicar cabeceras defensivas básicas a todas las rutas públicas sin introducir credenciales.
- Mantener metadatos públicos compartidos para título, descripción, Open Graph y Twitter sin inventar un dominio.
- Publicar una política `robots.txt` neutral que permita las rutas públicas y anunciar el sitemap cuando Vercel proporciona el dominio de producción.

### Fase 6: Asistencia editorial opcional

- Solo después de elegir un conjunto de Datos.gov.co y verificar sus derechos, preparar una entrada de evidencia corta con procedencia.
- Ofrecer un comando local de invocación manual a Gemini 3.1 Flash-Lite, no una API pública ni generación por visita.
- Rechazar contenido sin revisión de procedencia, derechos y privacidad; conservar la cita separada.
- Guardar únicamente el resumen en caché local ignorada por Git; no reintentar ni publicar automáticamente.
- Exigir que el operador confirme que el proyecto está en nivel gratuito sin facturación activa; no se autoriza el uso de pago.
- Validar cualquier borrador manualmente antes de considerarlo contenido del sitio.

## Tareas pequeñas

1. Inicializar Next.js con TypeScript.
2. Crear página principal con identidad neutral.
3. Crear `.gitignore` y `.env.example`.
4. Documentar fuentes y dependencias.
5. Añadir el directorio de fuentes verificadas a la página pública.
6. Añadir scripts de calidad.
7. Ejecutar lint, tests y build.
8. Crear PR a `main`.

## Dependencias

- Node.js y npm.
- Fuente candidata identificada; próximo paso: revisar privacidad/calidad y fijar un método de ingestión reproducible.
- Despliegue: cuenta/configuración de Vercel del usuario.
- Variables de entorno: ninguna para el esqueleto actual.
- Socrata: el endpoint legado probado para `mv2e-prx5` permite una consulta GET anónima. No se requiere `SOCRATA_APP_TOKEN` para esa consulta; no generar token salvo que una integración posterior lo necesite.
- Base de datos: Neon PostgreSQL tiene un endpoint dinámico opcional para asistencia. Requiere `DATABASE_URL` solo en ejecución; no se necesita para páginas estáticas ni build. Aplicar manualmente la migración antes de usarlo.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`: nombres reportados por el usuario, no usados por el código ni vinculados todavía a una fuente verificada.

## Criterios de aceptación

- El repositorio inicia y compila sin variables secretas.
- `.env` y `.env.local` están ignorados.
- No hay datos políticos inventados ni afirmaciones sin fuente.
- La documentación distingue hechos, fuentes y pendientes.
- `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` finalizan correctamente.
- El PR contiene únicamente cambios relacionados y apunta a `main`.
- La web no hace llamadas a Gemini; las llamadas manuales no ocurren sin confirmación explícita del nivel gratuito, evidencia revisada y clave disponible.

## Pruebas

- Compilación de producción.
- Lint del código.
- Validación de enlaces internos.
- Prueba manual de la página principal.
- Validación futura de esquemas y procedencia de datos.

## Problemas pendientes

- Aprobar el candidato `mv2e-prx5` para ingestión solo después de documentar revisión de privacidad registro por registro para direcciones/coordenadas, fijar una regla autorizada y reproducible para coordenadas inválidas, confirmar esquema y versión, y cumplir atribución/share-alike.
- Revisar estructura exacta y condiciones específicas de cada descarga, empezando por la fuente Registraduría enlazada en `/fuentes`.
- Definir el esquema y completar la conexión con Neon.
- Confirmar dominio y configuración de Vercel.

## Estado

- Inspección inicial: completa.
- Investigación de fuentes: candidato oficial/licencia identificado; calidad, privacidad e integración: pendientes.
- Interfaz pública `/consulta`: implementada con filtros locales de texto, tipo y fechas, validación de parámetros, paginación acotada y procedencia visible; los tipos disponibles se derivan de publicaciones aprobadas y no muestra registros hasta contar con ellas.
- Validación de la interfaz y paginación: `npm test` (38/38), lint, typecheck, build y `git diff --check` aprobados.
- Esqueleto: completo.
- Variables de entorno: la web estática no requiere variables; la herramienta local opcional de Gemini requiere `GEMINI_API_KEY` y la confirmación `GEMINI_BILLING_MODE=free`.
- `SOCRATA_APP_TOKEN`: opcional y no usado; la consulta probada del candidato `mv2e-prx5` no lo requiere.
- Neon PostgreSQL: endpoint opcional y esquema mínimo implementados; verificar conexión real y aplicar migración manualmente antes de habilitar un despliegue conectado.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`: documentadas como no consumidas; el servicio correspondiente no está verificado.
- `npm run data:audit:coordinates`: una petición agregada al recurso oficial, sin filas ni credenciales; no cambia el estado bloqueado de calidad o privacidad.
- `npm run data:audit:coordinates -- --input <snapshot-json-local>`: auditoría local de un archivo autorizado (máximo 32 MiB), con salida agregada y fingerprint; no descarga, importa, revisa privacidad ni aprueba datos.
- Gemini: herramienta local en preparación; requiere `GEMINI_API_KEY` y confirmación manual `GEMINI_BILLING_MODE=free`, pero el candidato de datos no está aprobado para ingestión y no hay fragmentos reales aprobados para procesar.
- No habilitar Gemini en el sitio público: los términos del servicio restringen API Clients dirigidos a menores o probablemente accesibles por ellos.
- `.env`: no se leyó ni modificó para implementar la consulta pública; no hay variables nuevas requeridas.
- La auditoría agregada del 2026-12-02 no leyó ni modificó `.env`; no necesita variables nuevas.
- Despliegue: las páginas públicas pueden compilarse sin secretos. La API opcional requiere configurar Neon por separado. Los conjuntos pendientes de revisión quedan fuera del sitio.
- Pruebas y build: completos y aprobados.
