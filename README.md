# Memoria Política

Memoria Política es un proyecto en formación para documentar y explorar información política colombiana con fuentes verificables.

El proyecto no publica datos políticos hasta comprobar su procedencia, fecha y condiciones de uso. No incluye cuentas, sesiones, autenticación, comentarios ni contenido aportado por visitantes.

## Estado

Fase inicial: fundación y esqueleto web.

Consulta `PLAN.md` para objetivos y fases, `PROGRESS.md` para avance y `docs/DATA_SOURCES.md` para fuentes.

La página `/fuentes` enlaza fuentes primarias y documenta sus condiciones. Se identificó un conjunto de puestos de votación de 2023 con licencia CC BY-SA 4.0, pero no se importaron sus filas: hay coordenadas fuera de rango y falta revisar la privacidad antes de crear mapas. La web no llama a modelos de IA. Hay una herramienta local, manual y opcional para preparar borradores con Gemini a partir de evidencia revisada.
Los candidatos de datos también pueden registrar su procedencia en `data/manifests/`. El manifiesto de `mv2e-prx5` muestra por qué sigue bloqueada la importación y puede validarse con `npm run data:validate -- --input data/manifests/mv2e-prx5.json`. El validador no descarga ni importa filas.

La auditoría opcional `npm run data:audit:coordinates` hace una sola consulta agregada al endpoint oficial para contar coordenadas fuera de rango. No descarga ni muestra filas, no requiere credenciales y no aprueba la calidad o privacidad del conjunto.

El esquema de registros normalizados se puede validar sin publicar datos con `npm run record:validate -- --record <registro.json> --manifest <manifiesto.json>`. Solo acepta registros ligados a un manifiesto con derechos, calidad, privacidad e ingestión aprobados. El comando no descarga ni importa datos; el candidato actual permanece bloqueado y no se incluye ningún registro político.

La función `queryPoliticalRecords` de `scripts/political-record-query.mjs` permite filtrar registros ya normalizados por texto, tipo y fechas, con límite y paginación acotados. Solo admite registros con manifiestos completados e importados; no hay registros de producción.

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
```

## Variables de entorno

La web estática no requiere variables de entorno. `.env.example` deja `DATABASE_URL=` vacío para mostrar la futura configuración. No conectes Neon ni añadas esta variable a Vercel para desplegar el sitio actual.

Neon PostgreSQL es la base de datos principal seleccionada para una siguiente fase. Cuando se implemente la conexión, se necesitará `DATABASE_URL`. Puedes preparar una conexión en Neon Console → **Connect** y copiar la cadena pooled recomendada para concurrencia serverless; todavía no la añadas a Vercel para el esqueleto actual.

Guarda localmente la cadena real en `.env.local` (ignorado por Git) y, cuando se implemente la integración, configúrala en Vercel como Secret. No la compartas por chat ni la añadas a Git. Hay un candidato de datos oficial documentado, pero no se ha implementado su ingestión; la consulta pública probada no necesitó API key. El comando de auditoría local hace una única consulta agregada, no importa datos ni requiere credenciales.

El usuario también indicó los nombres `DATOS_GOV_CLAVE_ID` y `DATOS_GOV_CLAVE_SECRETA`; el código no los consume y su servicio/API de destino no está verificado. Están solo como placeholders comentados en `.env.example`; no los configures en Vercel hasta confirmar una integración que los use. El endpoint público de Datos.gov.co probado no necesitó credenciales; no hay pipeline de ingestión implementado.

### Gemini (herramienta local opcional)

El comando `npm run ai:summary -- --input <archivo.json>` genera un borrador de una oración desde una entrada revisada. Es una acción explícita de un editor, no se invoca por visitas, no es una ruta pública y no publica resultados automáticamente. Solo acepta URL HTTPS de `www.datos.gov.co`, requiere revisión declarada de evidencia, derechos y datos personales, y limita la evidencia a 1.600 caracteres. La referencia de origen se conserva aparte del texto enviado al modelo.

Para habilitarlo, establece `GEMINI_API_KEY` y `GEMINI_BILLING_MODE=free` en el entorno local solo después de comprobar en Google AI Studio y Google Cloud que el proyecto usa el nivel gratuito y no tiene facturación activa. Esta condición es una comprobación manual, no un bloqueo técnico de Google; no hay autorización para uso de pago. Si falta cualquiera de las variables o el modo no es `free`, el comando informa que Gemini está deshabilitado. Sin clave, la web y el resto del proyecto siguen funcionando.

Google indica que el contenido de uso gratuito puede utilizarse para mejorar sus productos y ser revisado por personas; no envíes información sensible, confidencial, personal o identificable. En la práctica, no envíes frases atribuidas a una persona ni texto que permita identificarla mediante el contexto. Toda respuesta queda marcada como `draft_for_human_review` y debe verificarse contra la fuente antes de publicarse. La caché solo guarda el resumen, queda en `.cache/gemini-summaries/` (ignorado por Git) y evita volver a solicitar el mismo texto.

No uses Gemini como API de la web pública: los términos exigen que el usuario tenga 18 años y prohíben ofrecer API Clients dirigidos a menores de 18 o probablemente usados por ellos. Modelo, precios, cuotas, manejo de datos y condiciones vigentes se detallan en `docs/DATA_SOURCES.md`.

## Fuentes y neutralidad

Las fuentes oficiales tienen prioridad. Toda incorporación futura debe conservar URL, fecha de consulta o descarga, entidad responsable y limitaciones conocidas. Las opiniones editoriales no reemplazan ni reinterpretan cifras oficiales.
