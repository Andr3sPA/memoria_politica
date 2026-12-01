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
- El esqueleto actual no conecta a la base de datos y no incluye autenticación.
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
- Conectar Neon PostgreSQL con `DATABASE_URL` y aplicar migraciones/esquema.
- Documentar versión, URL, fecha de descarga y estado de cada dato.
- Añadir validaciones y pruebas de integridad.

### Fase 3: Primera fuente real

- Seleccionar un conjunto descargable cuya licencia y estructura estén verificadas.
- Incorporar un pipeline pequeño y reproducible.
- Mostrar únicamente datos comprobados.
- No importar archivos del visor de Registraduría hasta confirmar condiciones de reutilización para el conjunto concreto.

### Paso seguro mientras se verifica la fuente

- Publicar una ficha enlazada a la fuente oficial, con formatos declarados, atribución requerida y estado de revisión.
- No copiar ni redistribuir archivos cuya licencia de reutilización no esté clara.

### Fase 4: Interfaz pública

- Implementar listado, búsqueda y detalle.
- Mostrar siempre fuente y fecha.
- Añadir pruebas de accesibilidad y navegación.

### Fase 5: Preparación de despliegue

- Ejecutar lint, pruebas y build.
- Confirmar variables necesarias.
- Preparar revisión del PR hacia `main`.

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
- Próxima fuente real: confirmación de formato y licencia.
- Despliegue: cuenta/configuración de Vercel del usuario.
- Variables de entorno: ninguna para el esqueleto actual.
- Posible integración Socrata: token opcional únicamente si se elige un conjunto Socrata y el acceso anónimo no basta; no obtener todavía.
- Base de datos: Neon PostgreSQL está seleccionado. `DATABASE_URL` se necesita al implementar la conexión, pero no para el esqueleto; se puede preparar desde Neon Console → Connect.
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

- Confirmar qué conjunto oficial se incorporará primero.
- Revisar estructura exacta y condiciones específicas de cada descarga, empezando por la fuente Registraduría enlazada en `/fuentes`.
- Definir el esquema y completar la conexión con Neon.
- Confirmar dominio y configuración de Vercel.

## Estado

- Inspección inicial: completa.
- Investigación de fuentes: completa a nivel documental; integración: pendiente.
- Esqueleto: completo.
- Variables de entorno: no se requieren variables para el código implementado.
- Posible `SOCRATA_APP_TOKEN`: identificado como opcional y no usado; fuente de datos aún sin elegir.
- Neon PostgreSQL: proveedor principal seleccionado; conexión y `DATABASE_URL` pendientes de implementar.
- `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`: documentadas como no consumidas; el servicio correspondiente no está verificado.
- Gemini: herramienta local en preparación; requiere `GEMINI_API_KEY` y confirmación manual `GEMINI_BILLING_MODE=free`, pero no hay conjunto seleccionado ni frases reales aprobadas para procesar.
- No habilitar Gemini en el sitio público: los términos del servicio restringen API Clients dirigidos a menores o probablemente accesibles por ellos.
- Pruebas y build: completos y aprobados.
