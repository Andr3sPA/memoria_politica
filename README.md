# Memoria Política

Memoria Política es un proyecto en formación para documentar y explorar información política colombiana con fuentes verificables.

El proyecto no publica datos políticos hasta comprobar su procedencia, fecha y condiciones de uso. No incluye cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.

## Estado

Fase inicial: fundación y esqueleto web.

Consulta `PLAN.md` para objetivos y fases, `PROGRESS.md` para avance y `docs/DATA_SOURCES.md` para fuentes.

## Desarrollo local

Requisitos:

- Node.js 20 o superior
- npm

Comandos:

```text
npm install
npm run dev
npm run lint
npm test
npm run build
```

## Variables de entorno

El esqueleto actual no requiere variables de entorno.

No se deben crear ni editar archivos `.env` desde este proyecto. `.env` y `.env.local` están ignorados por Git. `.env.example` documenta si una integración futura requiere configuración.

## Fuentes y neutralidad

Las fuentes oficiales tienen prioridad. Toda incorporación futura debe conservar URL, fecha de consulta o descarga, entidad responsable y limitaciones conocidas. Las opiniones editoriales no reemplazan ni reinterpretan cifras oficiales.
