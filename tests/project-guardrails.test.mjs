import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("environment files are ignored except the example", async () => {
  const gitignore = await readFile(".gitignore", "utf8");
  assert.match(gitignore, /^\.env$/m);
  assert.match(gitignore, /^!\.env\.example$/m);
  for (const file of [".env", ".env.local", ".env.production", ".env.test"]) {
    execFileSync("git", ["check-ignore", "--no-index", "-q", file]);
  }
  assert.throws(() =>
    execFileSync("git", ["check-ignore", "--no-index", "-q", ".env.example"]),
  );
});

test("the environment example contains no secret variables", async () => {
  const example = await readFile(".env.example", "utf8");
  assert.match(example, /Variables necesarias para la aplicación estática actual: ninguna/);
  assert.match(example, /^DATABASE_URL=$/m);
  assert.match(example, /^# DATOS_GOV_CLAVE_ID=$/m);
  assert.match(example, /^# DATOS_GOV_CLAVE_SECRETA=$/m);
  assert.match(example, /^GEMINI_API_KEY=$/m);
  assert.match(example, /^GEMINI_BILLING_MODE=$/m);
  assert.doesNotMatch(example, /^[A-Z][A-Z0-9_]*=.+/m);
});

test("the initial page is honest about missing political data", async () => {
  const page = await readFile("app/page.tsx", "utf8");
  assert.match(page, /Todavía no se han integrado conjuntos[\s\S]*de datos/);
});

test("the source directory links to the official source and discloses reuse limits", async () => {
  const page = await readFile("app/fuentes/page.tsx", "utf8");
  assert.match(page, /https:\/\/observatorio\.registraduria\.gov\.co\/views\/electoral\/historicos-resultados\.php/);
  assert.match(page, /protegido por derechos de autor/);
  assert.match(page, /No hay cifras\s+electorales\s+importadas aquí/);
});

test("the verified Divipole source cites its license and warns against unvalidated map data", async () => {
  const page = await readFile("app/fuentes/page.tsx", "utf8");
  assert.match(page, /https:\/\/www\.datos\.gov\.co\/d\/mv2e-prx5/);
  assert.match(page, /https:\/\/www\.datos\.gov\.co\/resource\/mv2e-prx5\.json/);
  assert.match(page, /Creative Commons Atribución\/Reconocimiento-CompartirIgual\s+4\.0\s+Internacional/);
  assert.match(page, /ocho filas con coordenadas fuera de[\s\S]*rangos geográficos válidos/);
  assert.match(page, /No se han importado ni publicado filas/);
});

test("the senators directory is documented as official but not approved for profiles", async () => {
  const page = await readFile("app/fuentes/page.tsx", "utf8");

  assert.match(page, /https:\/\/www\.datos\.gov\.co\/d\/sjwx-dr6n/);
  assert.match(page, /https:\/\/www\.datos\.gov\.co\/resource\/sjwx-dr6n\.json/);
  assert.match(page, /DIRECTORIO DE SENADORES DE LA REPUBLICA/);
  assert.match(page, /privacidad no ha sido aprobada/);
  assert.match(page, /No se han importado ni publicado perfiles/);
});

test("the source directory exposes its locally searchable metadata without querying data rows", async () => {
  const page = await readFile("app/fuentes/page.tsx", "utf8");
  const status = await readFile("app/estado/page.tsx", "utf8");

  assert.match(page, /role="search"/);
  assert.match(page, /name="q"/);
  assert.match(page, /La búsqueda revisa solo las fichas documentadas/);
  assert.match(page, /No hay fuentes que coincidan/);
  assert.match(status, /el\s+buscador de fuentes\s+solo revisa fichas documentadas/);
  assert.doesNotMatch(page, /fetch\(/);
});

test("pages expose an accessible skip-navigation target", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");
  const home = await readFile("app/page.tsx", "utf8");
  const sources = await readFile("app/fuentes/page.tsx", "utf8");

  assert.match(layout, /href="#contenido-principal"/);
  assert.match(layout, /Saltar al contenido principal/);
  assert.match(home, /id="contenido-principal"/);
  assert.match(sources, /id="contenido-principal"/);
  assert.doesNotMatch(layout, /GEMINI_API_KEY\s*=/);
});

test("the methodology page links from public navigation", async () => {
  const home = await readFile("app/page.tsx", "utf8");
  const sources = await readFile("app/fuentes/page.tsx", "utf8");
  const methodology = await readFile("app/metodo/page.tsx", "utf8");

  assert.match(home, /href="\/metodo"/);
  assert.match(sources, /href="\/metodo"/);
  assert.match(methodology, /id="contenido-principal"/);
  assert.match(methodology, /No se publica una cifra, coordenada o[\s\S]*afirmación política/);
  assert.match(methodology, /revisión humana/);
  assert.doesNotMatch(methodology, /GEMINI_API_KEY\s*=/);
});

test("the custom not-found page provides accessible recovery links", async () => {
  const page = await readFile("app/not-found.tsx", "utf8");

  assert.match(page, /id="contenido-principal"/);
  assert.match(page, /aria-label="Opciones de navegación"/);
  assert.match(page, /href="\/"/);
  assert.match(page, /href="\/fuentes"/);
  assert.match(page, /href="\/metodo"/);
  assert.doesNotMatch(page, /GEMINI_API_KEY\s*=/);
});

test("the public status page explains deployment and pending MVP work", async () => {
  const home = await readFile("app/page.tsx", "utf8");
  const sources = await readFile("app/fuentes/page.tsx", "utf8");
  const status = await readFile("app/estado/page.tsx", "utf8");
  const records = await readFile("app/consulta/page.tsx", "utf8");
  const publishedData = await readFile("data/published-records.mjs", "utf8");

  assert.match(home, /href="\/estado"/);
  assert.match(home, /href="\/consulta"/);
  assert.match(sources, /href="\/estado"/);
  assert.match(records, /href="\/fuentes"/);
  assert.match(records, /todavía no hay registros aprobados disponibles para consulta/i);
  assert.match(
    records,
    /queryPoliticalRecords\(\s*publishedData\.records,\s*publishedData\.manifests/,
  );
  assert.match(records, /Array\.isArray\(params\.page\)/);
  assert.match(records, /Array\.isArray\(params\.type\)/);
  assert.match(records, /name="type"/);
  assert.match(records, /publishedRecordTypes/);
  assert.match(records, /tipo seleccionado no está disponible en los registros aprobados/i);
  assert.match(records, /MAX_QUERY_OFFSET/);
  assert.match(records, /aria-label="Paginación de resultados"/);
  assert.match(
    records,
    /buildRecordsHref\(query,\s*type,\s*fromDate,\s*throughDate,\s*page \+ 1\)/,
  );
  assert.match(records, /Última página disponible/);
  assert.match(publishedData, /manifests:\s*Object\.freeze\(\[\]\)/);
  assert.match(publishedData, /records:\s*Object\.freeze\(\[\]\)/);
  assert.match(status, /id="contenido-principal"/);
  assert.match(status, /No desplegar todavía/);
  assert.match(status, /No se han integrado conjuntos de datos/);
  assert.match(status, /Esquema de registros normalizados validado localmente/);
  assert.match(status, /sin registros importados/);
  assert.match(status, /Interfaz pública de consulta con filtros/);
  assert.match(status, /sin registros aprobados/);
  assert.match(status, /aprueben derechos, calidad y privacidad y se importen registros autorizados/);
  assert.match(status, /No se modificó el archivo real[\s\S]*de variables de entorno/);
  assert.doesNotMatch(status, /DATABASE_URL\s*=/);
});

test("the attendance route uses static minimised publication and source attribution", async () => {
  const page = await readFile("app/asistencia/page.tsx", "utf8");
  const layout = await readFile("app/layout.tsx", "utf8");
  const publication = await readFile("data/published-attendance.mjs", "utf8");

  assert.match(page, /publishedAttendance\.records/);
  assert.match(page, /motivos médicos|texto médico|medic/i);
  assert.match(page, /48i3-vuny/);
  assert.match(page, /https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\/deed\.es/);
  assert.match(page, /adaptación[\s\S]*minimizada/);
  assert.match(page, /compartir la adaptación[\s\S]*CC BY-SA 4\.0/);
  assert.match(layout, /href="\/asistencia"/);
  assert.doesNotMatch(publication, /INCAPACIDAD|MEDICA|RESOLUCION|COMUNICADO|FUERZA MAYOR/i);
});

test("attendance records have date and representative detail navigation", async () => {
  const page = await readFile("app/asistencia/page.tsx", "utf8");
  const detail = await readFile(
    "app/asistencia/[representative]/[date]/page.tsx",
    "utf8",
  );

  assert.match(page, /name="date"/);
  assert.match(page, /Abrir detalle/);
  assert.match(page, /slugifyRepresentative/);
  assert.match(detail, /findAttendanceRecord/);
  assert.match(detail, /notFound\(\)/);
  assert.match(detail, /CC BY-SA 4\.0/);
});

test("record search exposes an active-filter summary and reset link", async () => {
  const page = await readFile("app/consulta/page.tsx", "utf8");
  const summary = await readFile("app/consulta/filter-summary.mjs", "utf8");

  assert.match(page, /summarizeRecordFilters/);
  assert.match(summary, /Filtros activos/);
  assert.match(summary, /Sin filtros activos/);
  assert.match(page, /Limpiar todos los filtros/);
});

test("the public profiles directory is honest and approval-only", async () => {
  const page = await readFile("app/perfiles/page.tsx", "utf8");
  const layout = await readFile("app/layout.tsx", "utf8");

  assert.match(page, /Perfiles públicos/);
  assert.match(page, /0 perfiles públicos aprobados|result\.total/);
  assert.match(page, /Todavía no hay perfiles aprobados disponibles/);
  assert.match(page, /no se muestran datos\s+simulados/);
  assert.match(page, /publishedData\.records/);
  assert.match(layout, /href="\/perfiles"/);
});

test("the public footer links to record search", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");
  assert.match(layout, /href="\/consulta"[\s\S]*Consulta/);
});

test("the shared footer provides consistent public navigation", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");

  assert.match(layout, /<footer/);
  assert.match(layout, /aria-label="Navegación principal"/);
  assert.match(layout, /href="\/"/);
  assert.match(layout, /href="\/fuentes"/);
  assert.match(layout, /href="\/metodo"/);
  assert.match(layout, /href="\/estado"/);
});

test("the shared metadata is neutral and locale-specific", async () => {
  const layout = await readFile("app/layout.tsx", "utf8");

  assert.match(layout, /template:\s*"%s \| Memoria Política"/);
  assert.match(layout, /openGraph:/);
  assert.match(layout, /locale:\s*"es_CO"/);
  assert.match(layout, /twitter:/);
  assert.match(layout, /card:\s*"summary"/);
  assert.match(layout, /robots:/);
  assert.doesNotMatch(layout, /metadataBase:/);
});

test("the record detail route uses approved published data and honest 404 behavior", async () => {
  const detail = await readFile("app/consulta/[id]/page.tsx", "utf8");
  const search = await readFile("app/consulta/page.tsx", "utf8");

  assert.match(detail, /findPoliticalRecordById/);
  assert.match(detail, /publishedData\.records/);
  assert.match(detail, /notFound\(\)/);
  assert.match(detail, /Consultar registro original/);
  assert.match(search, /Abrir detalle/);
});

test("the public robots policy exposes all public routes", async () => {
  const robots = await readFile("public/robots.txt", "utf8");

  assert.match(robots, /^User-agent:\s*\*$/m);
  assert.match(robots, /^Allow:\s*\/$/m);
  assert.doesNotMatch(robots, /^Disallow:/m);
  assert.doesNotMatch(robots, /^Sitemap:\s*https?:\/\//m);
});

test("the deployment config adds defensive response headers", async () => {
  const config = await readFile("next.config.ts", "utf8");

  assert.match(config, /source:\s*"\/\(\.\*\)"/);
  assert.match(config, /X-Content-Type-Options[\s\S]*nosniff/);
  assert.match(config, /Referrer-Policy[\s\S]*strict-origin-when-cross-origin/);
  assert.match(config, /X-Frame-Options[\s\S]*DENY/);
  assert.match(config, /Permissions-Policy[\s\S]*camera=\(\)/);
});
