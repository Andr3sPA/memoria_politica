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
- Integraciones que requieren cuentas, API keys o servicios de pago.
- Comentarios, cuentas, sesiones, moderación o perfiles públicos.
- Scraping sin autorización, términos claros o estrategia de actualización.

## Arquitectura inicial

- Next.js con App Router y React.
- TypeScript y CSS.
- Contenido inicial estático.
- Páginas públicas sin base de datos ni autenticación.
- Importación futura por pipelines reproducibles desde fuentes oficiales.
- Separación explícita entre datos originales, normalizados y publicaciones.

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
- Documentar versión, URL, fecha de descarga y estado de cada dato.
- Añadir validaciones y pruebas de integridad.

### Fase 3: Primera fuente real

- Seleccionar un conjunto descargable cuya licencia y estructura estén verificadas.
- Incorporar un pipeline pequeño y reproducible.
- Mostrar únicamente datos comprobados.

### Fase 4: Interfaz pública

- Implementar listado, búsqueda y detalle.
- Mostrar siempre fuente y fecha.
- Añadir pruebas de accesibilidad y navegación.

### Fase 5: Preparación de despliegue

- Ejecutar lint, pruebas y build.
- Confirmar variables necesarias.
- Preparar revisión del PR hacia `main`.

## Tareas pequeñas

1. Inicializar Next.js con TypeScript.
2. Crear página principal con identidad neutral.
3. Crear `.gitignore` y `.env.example`.
4. Documentar fuentes y dependencias.
5. Añadir scripts de calidad.
6. Ejecutar lint, tests y build.
7. Crear PR a `main`.

## Dependencias

- Node.js y npm.
- Próxima fuente real: confirmación de formato y licencia.
- Despliegue: cuenta/configuración de Vercel del usuario.
- Variables de entorno: ninguna para el esqueleto actual.
- Posible integración Socrata: token opcional únicamente si se elige un conjunto Socrata y el acceso anónimo no basta; no obtener todavía.
- Base de datos: proveedor no decidido; no obtener credenciales todavía.

## Criterios de aceptación

- El repositorio inicia y compila sin variables secretas.
- `.env` y `.env.local` están ignorados.
- No hay datos políticos inventados ni afirmaciones sin fuente.
- La documentación distingue hechos, fuentes y pendientes.
- `npm run lint`, `npm test` si existe y `npm run build` finalizan correctamente.
- El PR contiene únicamente cambios relacionados y apunta a `main`.

## Pruebas

- Compilación de producción.
- Lint del código.
- Validación de enlaces internos.
- Prueba manual de la página principal.
- Validación futura de esquemas y procedencia de datos.

## Problemas pendientes

- Confirmar qué conjunto oficial se incorporará primero.
- Revisar estructura exacta y condiciones específicas de cada descarga.
- Confirmar si la arquitectura futura necesitará base de datos.
- Confirmar dominio y configuración de Vercel.

## Estado

- Inspección inicial: completa.
- Investigación de fuentes: completa a nivel documental; integración: pendiente.
- Esqueleto: completo.
- Variables de entorno: no se requieren variables para el código implementado.
- Posible `SOCRATA_APP_TOKEN`: identificado como opcional y no usado; fuente de datos aún sin elegir.
- Pruebas y build: completos y aprobados.
