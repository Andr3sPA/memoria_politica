# Memoria Política

Memoria Política es un proyecto en formación para documentar y explorar información política colombiana con fuentes verificables.

El proyecto no publica datos políticos hasta comprobar su procedencia, fecha y condiciones de uso. No incluye cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.

## Estado

Fase inicial: fundación y esqueleto web.

Consulta `PLAN.md` para objetivos y fases, `PROGRESS.md` para avance y `docs/DATA_SOURCES.md` para fuentes.

La página `/fuentes` enlaza una fuente electoral primaria identificada y explica las condiciones de reutilización aún pendientes; no republica datos electorales.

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
```

## Variables de entorno

El código actual no lee variables de entorno. El esqueleto estático no requiere configuración; `.env.example` deja `DATABASE_URL=` vacío para mostrar la futura configuración. No conectes Neon ni añadas esta variable a Vercel para desplegar el sitio actual.

Neon PostgreSQL es la base de datos principal seleccionada para una siguiente fase. Cuando se implemente la conexión, se necesitará `DATABASE_URL`. Puedes preparar una conexión en Neon Console → **Connect** y copiar la cadena pooled recomendada para concurrencia serverless; todavía no la añadas a Vercel para el esqueleto actual.

Guarda localmente la cadena real en `.env.local` (ignorado por Git) y, cuando se implemente la integración, configúrala en Vercel como Secret. No la compartas por chat ni la añadas a Git. La fuente de datos políticos aún está pendiente de selección; no se necesita ninguna API key de fuente ahora.

El usuario también indicó los nombres `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`; el código no los consume y su servicio/API de destino no está verificado. Están solo como placeholders comentados en `.env.example`; no los configures en Vercel hasta confirmar una integración que los use.

## Fuentes y neutralidad

Las fuentes oficiales tienen prioridad. Toda incorporación futura debe conservar URL, fecha de consulta o descarga, entidad responsable y limitaciones conocidas. Las opiniones editoriales no reemplazan ni reinterpretan cifras oficiales.
