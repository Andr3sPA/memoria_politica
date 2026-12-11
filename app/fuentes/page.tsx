import { canonicalMetadata } from "@/app/production-origin";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import attendanceSource from "@/data/manifests/48i3-vuny.json";
import representativesSource from "@/data/manifests/5pt5-nxdp.json";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { publishedProfiles } from "@/data/published-profiles.mjs";
import { formatAttendanceDate } from "@/app/asistencia/attendance-utils.mjs";
import { searchSources, sourceCatalog } from "./source-search.mjs";

const attendanceDates = [...new Set(publishedAttendance.records.map(({ date }) => date))].sort();
const firstAttendanceDate = attendanceDates[0];
const lastAttendanceDate = attendanceDates.at(-1);
const attendanceCheckedDate = publishedAttendance.checkedAt.slice(0, 10);

export const metadata: Metadata = {
  ...canonicalMetadata("/fuentes"),
  title: "Fuentes oficiales",
  description:
    "Fuentes primarias consultadas, sus condiciones de uso y el estado de verificación.",
};

const registraduriaUrl =
  "https://observatorio.registraduria.gov.co/views/electoral/historicos-resultados.php";
const divipoleUrl = "https://www.datos.gov.co/d/mv2e-prx5";
const divipoleApiUrl = "https://www.datos.gov.co/resource/mv2e-prx5.json";
const senatorsUrl = "https://www.datos.gov.co/d/sjwx-dr6n";
const senatorsApiUrl = "https://www.datos.gov.co/resource/sjwx-dr6n.json";
const ccBySaUrl = "https://creativecommons.org/licenses/by-sa/4.0/deed.es";
const dataTermsUrl = "https://herramientas.datos.gov.co/terminos";
const MAX_QUERY_LENGTH = 120;

export default function SourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-16 sm:px-10"
    >
      <Link
        className="mb-10 w-fit font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
        href="/"
      >
        Volver al inicio
      </Link>
      <Link
        className="mb-10 w-fit font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
        href="/metodo"
      >
        Consultar la metodología
      </Link>
      <Link
        className="mb-10 w-fit font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
        href="/estado"
      >
        Ver el estado del proyecto
      </Link>
      <header className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
          Procedencia y límites
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Fuentes oficiales
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Esta página enlaza fuentes primarias verificadas. No presenta resultados ni
          reproduce archivos hasta revisar las condiciones aplicables a cada conjunto.
        </p>
      </header>

      <Suspense
        fallback={
          <p role="status" className="mt-8 max-w-3xl text-slate-700">
            Cargando el directorio de fuentes.
          </p>
        }
      >
        <SourceDirectory searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SourceDirectory({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const rawQuery = typeof q === "string" ? q.trim() : "";
  const query = rawQuery.slice(0, MAX_QUERY_LENGTH);
  const filterError = Array.isArray(q)
    ? "Usa un solo valor para la búsqueda."
    : rawQuery.length > MAX_QUERY_LENGTH
      ? `La búsqueda admite hasta ${MAX_QUERY_LENGTH} caracteres.`
      : undefined;
  const matchingSources = filterError ? [] : searchSources(query);
  const matchingSourceIds = new Set(matchingSources.map((source) => source.id));

  return (
    <>
      <form
        action="/fuentes"
        method="get"
        role="search"
        aria-label="Buscar en el directorio de fuentes"
        className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label
          htmlFor="source-query"
          className="block font-semibold text-slate-950"
        >
          Buscar por entidad, conjunto, formato, licencia o estado
        </label>
        <div className="mt-3 flex flex-wrap gap-3">
          <input
            id="source-query"
            name="q"
            type="search"
            maxLength={MAX_QUERY_LENGTH}
            autoComplete="off"
            defaultValue={query}
            aria-invalid={filterError ? true : undefined}
            aria-describedby={filterError ? "source-query-error" : undefined}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-900"
          >
            Buscar fuentes
          </button>
          {(query || filterError) && (
            <Link
              className="self-center font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/fuentes"
            >
              Limpiar búsqueda
            </Link>
          )}
        </div>
        {filterError ? (
          <p id="source-query-error" role="alert" className="mt-4 text-sm font-semibold text-red-800">
            {filterError}
          </p>
        ) : (
          <p role="status" aria-live="polite" className="mt-4 text-sm text-slate-700">
            {query
              ? `Se encontraron ${matchingSources.length} de ${sourceCatalog.length} fuentes.`
              : `Directorio de ${sourceCatalog.length} fuentes identificadas.`}
          </p>
        )}
        <p className="mt-2 text-sm leading-6 text-slate-600">
          La búsqueda revisa solo las fichas documentadas; no consulta filas de datos
          ni servicios externos.
        </p>
      </form>

      {matchingSourceIds.has("asistencia") && (
        <section
          aria-labelledby="asistencia-title"
          className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold text-emerald-800">Datos publicados</p>
          <h2 id="asistencia-title" className="mt-2 text-xl font-bold text-slate-950">
            Asistencia a sesiones plenarias
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            {attendanceSource.source.publisher} publica este conjunto en Datos.gov.co
            con el identificador {attendanceSource.id}. La adaptación del sitio
            conserva el nombre público, el partido, la circunscripción, la fecha
            y una categoría general de asistencia.
          </p>
          <dl className="mt-4 grid gap-4 border-t border-slate-200 pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-slate-950">Período publicado</dt>
              <dd className="mt-1 text-slate-700">
                {firstAttendanceDate && lastAttendanceDate ? (
                  <>
                    <time dateTime={firstAttendanceDate}>{formatAttendanceDate(firstAttendanceDate)}</time>
                    {firstAttendanceDate !== lastAttendanceDate && (
                      <> a <time dateTime={lastAttendanceDate}>{formatAttendanceDate(lastAttendanceDate)}</time></>
                    )}
                  </>
                ) : (
                  "Sin sesiones publicadas"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-950">Consulta de la fuente</dt>
              <dd className="mt-1 text-slate-700">
                <time dateTime={attendanceCheckedDate}>{formatAttendanceDate(attendanceCheckedDate)}</time>
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-blue-700">
            <Link href="/asistencia" className="underline underline-offset-4">Consultar registros publicados</Link>
            <a href={attendanceSource.source.catalogUrl} className="underline underline-offset-4">Ficha oficial</a>
            <a href={attendanceSource.rights.licenseUrl} className="underline underline-offset-4">Licencia CC BY-SA 4.0</a>
          </div>
        </section>
      )}

      {matchingSourceIds.has("representantes") && (
        <section
          aria-labelledby="representantes-title"
          className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold text-emerald-800">Perfiles publicados</p>
          <h2
            id="representantes-title"
            className="mt-2 text-xl font-bold text-slate-950"
          >
            {representativesSource.source.title}
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            {representativesSource.source.publisher} publica el conjunto oficial
            2026–2027 en Datos.gov.co. La adaptación conserva {publishedProfiles.records.length}{" "}
            perfiles con nombre, partido o movimiento y circunscripción. De{" "}
            {publishedProfiles.sourceRowCount} filas se retiraron{" "}
            {publishedProfiles.duplicateRowsRemoved} duplicados exactos. No se
            consultaron ni conservaron datos de contacto; tampoco se incorporó la
            comisión porque el catálogo etiqueta su campo técnico como oficina.
          </p>
          <p className="mt-3 leading-7 text-slate-700">
            Un valor publicado de partido o movimiento contiene una referencia legal;
            se muestra literalmente, sin reinterpretación. Consulta realizada el{" "}
            <time dateTime={publishedProfiles.checkedAt.slice(0, 10)}>
              {publishedProfiles.checkedAt.slice(0, 10)}
            </time>
            ; el catálogo reporta actualización de datos el{" "}
            <time dateTime={publishedProfiles.sourceUpdatedAt}>
              {publishedProfiles.sourceUpdatedAt}
            </time>
            . La licencia declarada es CC BY-SA 4.0 y la adaptación debe compartirse
            bajo CC BY-SA 4.0 o una licencia compatible.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-blue-700">
            <Link href="/perfiles" className="underline underline-offset-4">
              Consultar los perfiles
            </Link>
            <a
              href={representativesSource.source.catalogUrl}
              className="underline underline-offset-4"
            >
              Ficha oficial
            </a>
            <a
              href={representativesSource.rights.licenseUrl}
              className="underline underline-offset-4"
              target="_blank"
              rel="noreferrer"
            >
              Licencia CC BY-SA 4.0
            </a>
          </div>
        </section>
      )}

      {matchingSourceIds.has("senadores") && (
        <section
          aria-labelledby="senadores-title"
          className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-amber-800">
            Candidato oficial bloqueado para perfiles
          </p>
          <h2
            id="senadores-title"
            className="mt-3 text-2xl font-semibold text-slate-950"
          >
            DIRECTORIO DE SENADORES DE LA REPUBLICA
          </h2>
          <p className="mt-4 leading-7 text-slate-700">
            Datos.gov.co atribuye el conjunto al Senado de la República y lo identifica
            como oficial. Los metadatos históricos muestran nombres, partido, periodo,
            comisiones y datos de voto, además de correo, teléfono, redes y datos de
            nacimiento.
          </p>
          <p className="mt-4 leading-7 text-slate-700">
            El catálogo declara la licencia{" "}
            <a className="underline" href={ccBySaUrl} target="_blank" rel="noreferrer">
              Creative Commons Atribución/Reconocimiento-CompartirIgual 4.0
              Internacional
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
            , sujeta a atribución, enlace e indicación de cambios bajo el mismo conjunto
            de condiciones. La licencia no elimina otros derechos aplicables.
          </p>
          <p className="mt-4 leading-7 text-slate-700">
            La revisión de calidad y privacidad no ha sido aprobada. Los metadatos
            declaran datos históricos del periodo 2018–2022 y incluyen datos personales
            y de contacto; no se ha definido qué campos pueden publicarse ni confirmado
            una versión actualizada. No se han importado ni publicado perfiles.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={senatorsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Consultar ficha en Datos.gov.co
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={senatorsApiUrl}
              target="_blank"
              rel="noreferrer"
            >
              Ver endpoint JSON
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={dataTermsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Términos del portal
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </p>
          <p className="mt-6 border-t border-slate-200 pt-5 text-sm leading-6 text-slate-600">
            Atribución de consulta: Senado de la República, “DIRECTORIO DE SENADORES
            DE LA REPUBLICA”, Portal de Datos Abiertos,{" "}
            <a className="underline" href={senatorsUrl}>
              {senatorsUrl}
            </a>
            , licencia CC BY-SA 4.0 declarada; consultado el 2 de diciembre de 2026.
          </p>
        </section>
      )}

      {matchingSourceIds.has("divipole") && (
        <section
          aria-labelledby="divipole-title"
          className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
            Conjunto oficial con licencia declarada
          </p>
          <h2
            id="divipole-title"
            className="mt-3 text-2xl font-semibold text-slate-950"
          >
            Divipole Elecciones Territoritoriales 2023 con georreferenciación
          </h2>
          <p className="mt-4 leading-7 text-slate-700">
            Datos.gov.co atribuye este conjunto a la Registraduría Nacional del Estado
            Civil y lo identifica como oficial. Describe puestos y lugares de votación
            para las elecciones territoriales de 2023, con campos de departamento,
            municipio, dirección y coordenadas; no contiene resultados de votación.
          </p>
          <p className="mt-4 leading-7 text-slate-700">
            La ficha declara la licencia{" "}
            <a className="underline" href={ccBySaUrl} target="_blank" rel="noreferrer">
              Creative Commons Atribución/Reconocimiento-CompartirIgual 4.0
              Internacional
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
            . Requiere atribuir la fuente, enlazar la licencia e indicar cambios; las
            adaptaciones deben compartirse bajo la misma licencia o una compatible.
            También se debe conservar la fecha de actualización indicada por el portal.
          </p>
          <p className="mt-4 leading-7 text-slate-700">
            La API pública devolvió 12.922 filas en una consulta del 1 de diciembre de
            2026. Una comprobación agregada encontró ocho filas con coordenadas fuera de
            los rangos geográficos válidos. No se han importado ni publicado filas y no
            se deben mostrar mapas con las coordenadas originales hasta validar su
            calidad y revisar la privacidad de las direcciones.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={divipoleUrl}
              target="_blank"
              rel="noreferrer"
            >
              Consultar ficha en Datos.gov.co
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={divipoleApiUrl}
              target="_blank"
              rel="noreferrer"
            >
              Ver endpoint JSON
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={dataTermsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Términos del portal
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </p>
          <p className="mt-6 border-t border-slate-200 pt-5 text-sm leading-6 text-slate-600">
            Atribución de consulta: Portal de Datos Abiertos, “Divipole Elecciones
            Territoritoriales 2023 con georreferenciación”, Registraduría Nacional del
            Estado Civil,{" "}
            <a className="underline" href={divipoleUrl}>
              {divipoleUrl}
            </a>
            , licencia CC BY-SA 4.0, última actualización de datos indicada: 11 de
            octubre de 2023; consultado el 1 de diciembre de 2026.
          </p>
        </section>
      )}

      {matchingSourceIds.has("registraduria") && (
        <section
          aria-labelledby="registraduria-title"
          className="mt-10 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
            Fuente oficial identificada
          </p>
          <h2
            id="registraduria-title"
            className="mt-3 text-2xl font-semibold text-slate-950"
          >
            Registraduría Nacional del Estado Civil
          </h2>
          <p className="mt-4 leading-7 text-slate-700">
            El visor histórico oficial describe archivos descargables de resultados
            electorales, con formatos que incluyen ZIP y CSV según el proceso. La ficha
            pública fue consultada el 1 de diciembre de 2026.
          </p>
          <p className="mt-4 leading-7 text-slate-700">
            La página indica que su contenido está protegido por derechos de autor y
            exige citar autor, título, sitio, URL y fecha de acceso. No se encontró una
            licencia explícita que autorice en concreto la republicación de esos
            archivos, por lo que esta aplicación no descarga ni redistribuye los datos.
          </p>
          <p className="mt-4 leading-7 text-slate-700">
            Estado: fuente y descarga pública identificadas; reutilización de los
            archivos pendiente de revisión de términos. No hay cifras electorales
            importadas aquí.
          </p>
          <p className="mt-6">
            <a
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href={registraduriaUrl}
              target="_blank"
              rel="noreferrer"
            >
              Consultar el visor histórico en Registraduría
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </p>
          <p className="mt-6 border-t border-slate-200 pt-5 text-sm leading-6 text-slate-600">
            Atribución de consulta: Registraduría Nacional del Estado Civil, “Visor
            histórico de resultados electorales”, Observatorio Electoral,{" "}
            <a className="underline" href={registraduriaUrl}>
              {registraduriaUrl}
            </a>
            , consultado el 1 de diciembre de 2026.
          </p>
        </section>
      )}

      {!filterError && matchingSources.length === 0 && (
        <p className="mt-8 max-w-3xl rounded-lg border border-slate-200 bg-white p-5 text-slate-700">
          No hay fuentes que coincidan. Prueba con el nombre de una entidad, un formato
          o una condición de reutilización.
        </p>
      )}
    </>
  );
}
