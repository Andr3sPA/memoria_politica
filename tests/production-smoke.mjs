import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { slugifyRepresentative } from "../app/asistencia/attendance-utils.mjs";
import { formatAttendanceCsv } from "../app/asistencia/attendance-csv.mjs";
import { publishedAttendance } from "../data/published-attendance.mjs";
import { publishedProfiles } from "../data/published-profiles.mjs";

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "0"],
  { stdio: ["ignore", "pipe", "inherit"] },
);

const origin = new Promise((resolve, reject) => {
  let output = "";
  server.stdout.setEncoding("utf8");
  server.stdout.on("data", (chunk) => {
    process.stdout.write(chunk);
    output += chunk;
    const match = output.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)\s/);
    if (match) resolve(match[1]);
  });
  server.once("error", reject);
  server.once("exit", (code) => reject(new Error(`El servidor terminó con código ${code}.`)));
});

try {
  const base = await Promise.race([
    origin,
    delay(15_000, null, { ref: false }).then(() => {
      throw new Error("El servidor de producción no inició en 15 segundos.");
    }),
  ]);
  const request = (path) => fetch(new URL(path, base), { signal: AbortSignal.timeout(15_000) });
  const home = await request("/");
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(homeHtml, /La política se entiende mejor cuando puedes seguir la fuente/);
  assert.match(homeHtml, /Periodismo e investigación/);
  assert.match(homeHtml, /Estudiantes y docentes/);
  assert.match(homeHtml, /Ciudadanía y veeduría/);
  const mainNavigation = homeHtml.match(/<nav\b[^>]*aria-label="Navegación principal"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(mainNavigation);
  for (const path of ["/consulta", "/perfiles", "/asistencia", "/fuentes"]) {
    assert.ok(mainNavigation.includes(`href="${path}"`), `Falta ${path} en la navegación principal`);
  }
  assert.ok(homeHtml.includes("No es un canal oficial"));

  const attendanceDirectory = await request("/asistencia");
  assert.equal(attendanceDirectory.status, 200);
  const attendanceDirectoryHtml = await attendanceDirectory.text();
  assert.ok(attendanceDirectoryHtml.includes('href="/perfiles"'));
  assert.ok(attendanceDirectoryHtml.includes('href="/fuentes?q=48i3-vuny"'));

  const sourceMatch = await request("/fuentes?q=48i3-vuny");
  assert.equal(sourceMatch.status, 200);
  assert.match(await sourceMatch.text(), /id="asistencia-title"/);

  for (const [params, error] of [
    [new URLSearchParams([["q", "48i3-vuny"], ["q", "5pt5-nxdp"]]), "Usa un solo valor para la búsqueda."],
    [new URLSearchParams({ q: "48i3-vuny ".repeat(12) + "x" }), "La búsqueda admite hasta 120 caracteres."],
  ]) {
    const response = await request(`/fuentes?${params}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(error));
    assert.match(html, /aria-describedby="source-query-error"/);
    assert.match(html, /Limpiar búsqueda/);
    assert.doesNotMatch(html, /id="asistencia-title"|No hay fuentes que coincidan/);
  }

  const attendanceSearchToken = publishedAttendance.records[0].representative.split(/\s+/)[0];
  const overlongAttendanceSearch = new URLSearchParams({
    q: Array(150).fill(attendanceSearchToken).join(" "),
  });
  const invalidAttendanceSearch = await request(`/asistencia?${overlongAttendanceSearch}`);
  assert.equal(invalidAttendanceSearch.status, 200);
  const invalidAttendanceSearchHtml = await invalidAttendanceSearch.text();
  assert.match(invalidAttendanceSearchHtml, /La búsqueda admite hasta 120 caracteres/);
  assert.doesNotMatch(invalidAttendanceSearchHtml, /Abrir detalle/);

  const noMatchAttendancePage = await request(
    "/asistencia?q=zzzzzzzzzzzzzzzzzzzzzzzzzzzz&page=2",
  );
  assert.equal(noMatchAttendancePage.status, 200);
  const noMatchAttendancePageHtml = await noMatchAttendancePage.text();
  assert.match(noMatchAttendancePageHtml, /No hay registros que coincidan con estos filtros\./);
  assert.doesNotMatch(noMatchAttendancePageHtml, /No hay registros en la página 2/);

  const profiles = await request("/perfiles");
  assert.equal(profiles.status, 200);
  const profilesHtml = await profiles.text();
  assert.match(profilesHtml, /181 perfiles públicos/);
  assert.match(profilesHtml, /Aída Marina Quilcué Vivas/);
  assert.match(profilesHtml, /5pt5-nxdp/);
  assert.match(profilesHtml, /2026-11-11/);
  assert.match(profilesHtml, /CC BY-SA 4\.0/);
  const normalizedProfilesHtml = profilesHtml.replace(/<!--.*?-->/g, "");
  assert.match(normalizedProfilesHtml, /<span aria-current="page">\s*Página 1 de 10\s*<\/span>/);

  const secondProfilePage = await request("/perfiles?page=2");
  assert.equal(secondProfilePage.status, 200);
  const secondProfilePageHtml = (await secondProfilePage.text()).replace(/<!--.*?-->/g, "");
  assert.match(secondProfilePageHtml, /<span aria-current="page">\s*Página 2 de 10\s*<\/span>/);

  const profileSearch = new URLSearchParams({ q: "Aída Marina Quilcué Vivas" });
  const singleProfileMatch = await request(`/perfiles?${profileSearch}`);
  assert.equal(singleProfileMatch.status, 200);
  assert.match(await singleProfileMatch.text(), /1 perfil público\./);

  const sampleProfile = publishedProfiles.records[0];
  const reorderedKeywords = new URLSearchParams({
    q: `${sampleProfile.party.split(/\s+/)[0]} ${sampleProfile.name.split(/\s+/).slice(-1)[0]}`,
  });
  const keywordProfileMatch = await request(`/perfiles?${reorderedKeywords}`);
  assert.equal(keywordProfileMatch.status, 200);
  assert.ok((await keywordProfileMatch.text()).includes(sampleProfile.name));

  for (const invalidPath of ["/perfiles?q=uno&q=dos", "/perfiles?page=1&page=2"]) {
    const invalidProfiles = await request(invalidPath);
    assert.equal(invalidProfiles.status, 200, invalidPath);
    const invalidProfilesHtml = await invalidProfiles.text();
    assert.match(invalidProfilesHtml, /Usa un solo valor para cada filtro\./);
    assert.match(invalidProfilesHtml, /Limpiar filtros/);
    assert.doesNotMatch(invalidProfilesHtml, /Aída Marina Quilcué Vivas/);
  }

  const outOfRangeProfiles = await request(`/perfiles?${profileSearch}&page=2`);
  assert.equal(outOfRangeProfiles.status, 200);
  const outOfRangeProfilesHtml = await outOfRangeProfiles.text();
  assert.match(outOfRangeProfilesHtml, /hay 1 perfil en total\./);
  assert.match(outOfRangeProfilesHtml, /Última página disponible/);
  assert.ok(outOfRangeProfilesHtml.includes(`href="/perfiles?${profileSearch}"`));
  const outOfRangePagination = outOfRangeProfilesHtml.replace(/<!--.*?-->/g, "").match(
    /<nav aria-label="Paginación de perfiles"[\s\S]*?<\/nav>/,
  )?.[0];
  assert.ok(outOfRangePagination);
  assert.doesNotMatch(outOfRangePagination, /aria-current="page"/);

  const query = await request("/consulta");
  assert.equal(query.status, 200);
  const queryHtml = await query.text();
  assert.match(queryHtml, /Todavía no hay registros aprobados disponibles para consulta general/);
  assert.ok(queryHtml.includes('href="/perfiles"'));
  assert.ok(queryHtml.includes('href="/asistencia"'));

  const invalidQueryFilters = await request("/consulta?q=uno&q=dos");
  assert.equal(invalidQueryFilters.status, 200);
  const invalidQueryFiltersHtml = await invalidQueryFilters.text();
  assert.match(invalidQueryFiltersHtml, /Usa un solo valor para cada filtro\./);
  assert.match(invalidQueryFiltersHtml, /No se pudieron aplicar los filtros\./);
  assert.ok(invalidQueryFiltersHtml.includes('href="/consulta">Limpiar todos los filtros</a>'));
  assert.doesNotMatch(invalidQueryFiltersHtml, /Sin filtros activos\./);

  const robots = await request("/robots.txt");
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /^User-Agent: \*$/im);
  assert.match(robotsText, /^Allow: \/$/im);

  const sitemap = await request("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const sitemapXml = await sitemap.text();
  assert.match(sitemapXml, /<urlset\b/);
  const locations = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);

  const hostname = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const productionOrigin = hostname ? `https://${hostname}` : undefined;
  if (productionOrigin) {
    assert.ok(robotsText.includes(`Sitemap: ${productionOrigin}/sitemap.xml`));
    const expectedPaths = ["/", "/asistencia", "/asistencia/sesiones", "/consulta", "/estado", "/fuentes", "/metodo", "/perfiles"];
    assert.deepEqual(locations.map((url) => new URL(url).pathname).sort(), expectedPaths.sort());
    for (const url of locations) {
      const path = new URL(url).pathname;
      assert.equal(url, productionOrigin + path);
      const page = await request(path + "?q=prueba&page=2");
      assert.equal(page.status, 200, path);
      assert.ok((await page.text()).includes(`rel="canonical" href="${url}"`), path);
    }
  } else {
    assert.doesNotMatch(robotsText, /^Sitemap:/im);
    assert.deepEqual(locations, []);
  }

  const summary = await request("/asistencia/sesiones");
  assert.equal(summary.status, 200);
  const summaryHtml = await summary.text();

  async function checkCsv(path, filename, records) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("content-type"), "text/csv; charset=utf-8");
    assert.equal(response.headers.get("content-disposition"), `attachment; filename="${filename}"`);
    assert.match(response.headers.get("link") ?? "", /rel="via".*rel="license"/);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.equals(Buffer.from(formatAttendanceCsv(records))), `CSV inesperado en ${path}`);
  }

  const { sourceId, records } = publishedAttendance;
  await checkCsv("/asistencia/descarga", `asistencia-${sourceId}.csv`, records);

  const jsonPath = "/asistencia/datos.json";
  if (records.length > 0) assert.ok(summaryHtml.includes(`href="${jsonPath}"`));
  const json = await request(jsonPath);
  assert.equal(json.status, 200);
  assert.match(json.headers.get("content-type") ?? "", /^application\/json/);
  assert.equal(json.headers.get("content-disposition"), `attachment; filename="asistencia-${sourceId}.json"`);
  const publication = await json.json();
  assert.equal(publication.source.id, sourceId);
  assert.equal(publication.source.publisher, "Cámara de Representantes");
  assert.equal(publication.source.catalogUrl, `https://www.datos.gov.co/d/${sourceId}`);
  assert.deepEqual(publication.license, publishedAttendance.rights);
  assert.equal(publication.checkedAt, publishedAttendance.checkedAt);
  assert.deepEqual(publication.records, records);

  for (const date of new Set(records.map((record) => record.date))) {
    const path = `/asistencia/descarga/${date}`;
    assert.ok(summaryHtml.includes(`href="${path}"`), `Falta el enlace a ${path}`);
    await checkCsv(path, `asistencia-${sourceId}-${date}.csv`, records.filter((record) => record.date === date));
  }

  if (records.length > 0) {
    const { date, status, representative } = records[0];
    const slug = slugifyRepresentative(representative);
    const detail = await request(`/asistencia/${slug}/${date}?regreso=status%3D${status}`);
    assert.equal(detail.status, 200);
    const detailHtml = await detail.text();
    assert.match(detailHtml, /<title>Asistencia de .+ · \d{4}-\d{2}-\d{2} \| Memoria Política<\/title>/);
    assert.ok(detailHtml.includes("Volver a los resultados"));
    const related = records.filter((record) =>
      record.representative === representative &&
      record.department === records[0].department &&
      record.date !== date,
    );
    for (const { date: relatedDate } of related) {
      assert.ok(detailHtml.includes(`href="/asistencia/${slug}/${relatedDate}?`));
    }
    const canonical = detailHtml.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(canonical, productionOrigin ? `${productionOrigin}/asistencia/${slug}/${date}` : undefined);
    const filtered = new URLSearchParams({ date, status });
    const sessionPages = Math.ceil(records.filter((record) => record.date === date).length / 20);
    if (sessionPages > 2) {
      const first = await request(`/asistencia?date=${date}&sort=reciente`);
      assert.equal(first.status, 200);
      const firstHtml = (await first.text()).replace(/<!--.*?-->/g, "");
      assert.match(firstHtml, /<span aria-current="page">Página 1 de \d+<\/span>/);
      assert.ok(firstHtml.includes(`href="/asistencia?date=${date}&amp;sort=reciente&amp;page=${sessionPages}"`));
      const last = await request(`/asistencia?date=${date}&sort=reciente&page=${sessionPages}`);
      assert.equal(last.status, 200);
      const lastHtml = (await last.text()).replace(/<!--.*?-->/g, "");
      assert.match(lastHtml, /aria-label="Paginación de asistencia"/);
      assert.match(lastHtml, new RegExp(`<span aria-current="page">Página ${sessionPages} de ${sessionPages}</span>`));
      assert.ok(lastHtml.includes(`href="/asistencia?date=${date}&amp;sort=reciente"`));
      assert.match(lastHtml, /Primera<\/a>/);

      const beyondLastPage = await request(
        `/asistencia?date=${date}&sort=reciente&page=${sessionPages + 1}`,
      );
      assert.equal(beyondLastPage.status, 200);
      const beyondLastPageHtml = (await beyondLastPage.text()).replace(/<!--.*?-->/g, "");
      assert.match(beyondLastPageHtml, /La página solicitada está fuera del rango disponible/);
      assert.match(beyondLastPageHtml, new RegExp(`No hay registros en la página ${sessionPages + 1};`));
      assert.ok(beyondLastPageHtml.includes(
        `href="/asistencia?date=${date}&amp;sort=reciente&amp;page=${sessionPages}">Última página disponible</a>`,
      ));
      assert.doesNotMatch(beyondLastPageHtml, /Abrir detalle/);
    }
    const path = `/asistencia/descarga/filtrada?${filtered}`;
    const listed = await request(`/asistencia?${filtered}`);
    assert.equal(listed.status, 200);
    assert.ok((await listed.text()).includes(`href="${path.replaceAll("&", "&amp;")}"`));
    await checkCsv(
      `${path}&page=2&sort=reciente`,
      `asistencia-${sourceId}-filtrada.csv`,
      records.filter((record) => record.date === date && record.status === status),
    );
  }

  const dates = [...new Set(records.map((record) => record.date))].sort();
  if (dates.length >= 2) {
    const [from, to] = dates.slice(-2);
    const range = new URLSearchParams({ from, to });
    const filteredRows = records.filter((record) => record.date >= from && record.date <= to);
    const listed = await request(`/asistencia?${range}`);
    assert.equal(listed.status, 200);
    const listedHtml = await listed.text();
    assert.ok(listedHtml.includes(`href="/asistencia/descarga/filtrada?${range.toString().replaceAll("&", "&amp;")}"`));
    await checkCsv(`/asistencia/descarga/filtrada?${range}`, `asistencia-${sourceId}-filtrada.csv`, filteredRows);
    await checkCsv(
      `/asistencia/descarga/filtrada?from=${to}`,
      `asistencia-${sourceId}-filtrada.csv`,
      records.filter((record) => record.date >= to),
    );
    const reversed = await request(`/asistencia/descarga/filtrada?from=${to}&to=${from}`);
    assert.equal(reversed.status, 400);
    assert.match((await reversed.json()).error, /posterior/);
    await checkCsv(
      `/asistencia/descarga/filtrada?date=${from}&from=${to}`,
      `asistencia-${sourceId}-filtrada.csv`,
      [],
    );
  }

  const invalid = await request("/asistencia/descarga/filtrada?status=asistio&status=excusa");
  assert.equal(invalid.status, 400);
  await invalid.body?.cancel();

  const missingDetail = await request("/asistencia/registro-inexistente/2026-07-20");
  const missingDetailHtml = await missingDetail.text();
  assert.match(missingDetailHtml, /<meta name="robots" content="noindex[^"]*"/);
  assert.ok(missingDetailHtml.includes("Volver al listado de asistencia"));
  assert.ok(missingDetailHtml.includes("Ver resumen de sesiones"));

  const missing = await request("/asistencia/descarga/fecha-invalida");
  assert.equal(missing.status, 404);
  await missing.body?.cancel();
  console.log("Portada, metadatos, resumen y descargas de producción verificados.");
} finally {
  server.kill();
}
