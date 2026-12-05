import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { attendanceStatusLabels, formatAttendanceDate, getAttendanceStatusLabel, isAttendanceDate, slugifyRepresentative } from "./attendance-utils.mjs";

export const metadata: Metadata = {
  title: "Asistencia legislativa",
  description:
    "Consulta pública minimizada de asistencia de Representantes a sesiones plenarias.",
};

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
  date?: string | string[];
  department?: string | string[];
  party?: string | string[];
  page?: string | string[];
  sort?: string | string[];
}>;

function getSingleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const PAGE_SIZE = 20;
const validStatuses = Object.keys(attendanceStatusLabels);

const departments = new Set(
  publishedAttendance.records.map(({ department }) => department),
);
const compareLabels = new Intl.Collator("es-CO").compare;
const departmentOptions = [...departments].sort(compareLabels);
const parties = new Set(publishedAttendance.records.map(({ party }) => party));
const partyOptions = [...parties].sort(compareLabels);

const publishedDates = new Set(publishedAttendance.records.map(({ date }) => date));
const dateOptions = [...publishedDates].sort().reverse().map((value) => ({
  value,
  label: formatAttendanceDate(value),
}));

const searchableAttendance = publishedAttendance.records.map((record) => ({
  record,
  searchable: normalize(`${record.representative} ${record.party} ${record.department}`),
}));

const newestAttendance = [...searchableAttendance].sort((a, b) =>
  b.record.date.localeCompare(a.record.date),
);

export default function AttendancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-16 sm:px-10"
    >
      <header className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
          Actividad pública
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Asistencia a sesiones plenarias
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Registro minimizado de asistencia de Representantes. Se publican nombre
          público, partido, departamento, fecha y una categoría general; no se
          incluyen motivos médicos ni resoluciones.
        </p>
        <Link
          href="/asistencia/sesiones"
          className="mt-4 inline-block font-semibold text-blue-700 underline underline-offset-4"
        >
          Ver asistencia por fecha de sesión
        </Link>
      </header>
      <Suspense
        fallback={
          <p role="status" className="mt-6 max-w-3xl text-sm text-slate-700">
            Cargando filtros de asistencia…
          </p>
        }
      >
        <AttendanceDirectory searchParams={searchParams} />
      </Suspense>
      <nav aria-label="Páginas relacionadas" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href={{ pathname: "/fuentes", query: { q: publishedAttendance.sourceId } }}
        >
          Ver ficha de la fuente
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href="/consulta"
        >
          Consultar registros
        </Link>
      </nav>
    </main>
  );
}

async function AttendanceDirectory({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = getSingleValue(params.q).trim().slice(0, 120);
  const status = getSingleValue(params.status);
  const date = getSingleValue(params.date).trim();
  const department = getSingleValue(params.department);
  const party = getSingleValue(params.party);
  const sort = getSingleValue(params.sort);
  const pageValue = getSingleValue(params.page);
  const requestedPage = pageValue === "" ? 1 : Number(pageValue);
  const repeatedParameter = [
    params.q, params.status, params.date, params.department, params.party, params.page, params.sort,
  ].some(Array.isArray);

  const validDate = date !== "" && isAttendanceDate(date);
  let filterError: string | undefined;
  if (repeatedParameter) {
    filterError = "Usa un solo valor para cada filtro.";
  } else if (status && !validStatuses.includes(status)) {
    filterError = "El estado seleccionado no está disponible.";
  } else if (department && !departments.has(department)) {
    filterError = "El departamento o circunscripción seleccionado no está disponible.";
  } else if (party && !parties.has(party)) {
    filterError = "El partido seleccionado no está disponible.";
  } else if (sort && sort !== "reciente") {
    filterError = "El orden seleccionado no está disponible.";
  } else if (date && !validDate) {
    filterError = "Ingresa una fecha válida en el formato AAAA-MM-DD.";
  } else if (
    !Number.isSafeInteger(requestedPage) ||
    (pageValue !== "" && !/^[1-9]\d*$/.test(pageValue))
  ) {
    filterError = "Ingresa un número de página válido.";
  }

  const normalizedQuery = normalize(query);
  const terms = normalizedQuery ? normalizedQuery.split(/\s+/) : [];
  const sortedAttendance = sort === "reciente" ? newestAttendance : searchableAttendance;
  const records = filterError
    ? []
    : sortedAttendance.filter(({ record, searchable }) =>
        (!status || record.status === status) &&
        (!date || record.date === date) &&
        (!department || record.department === department) &&
        (!party || record.party === party) &&
        terms.every((term) => searchable.includes(term)),
      );
  const pageCount = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const visibleRecords = records.slice(start, start + PAGE_SIZE);

  const activeFilters = [
    { key: "q", value: query, label: query, name: "Búsqueda" },
    { key: "date", value: date, label: validDate ? formatAttendanceDate(date) : date, name: "Fecha" },
    { key: "status", value: status, label: getAttendanceStatusLabel(status), name: "Estado" },
    { key: "department", value: department, label: department, name: "Circunscripción" },
    { key: "party", value: party, label: party, name: "Partido" },
    { key: "sort", value: sort, label: "Sesiones más recientes primero", name: "Orden" },
  ].filter(({ value }) => value !== "");

  function resultsQuery(targetPage: number, excludedFilter?: string) {
    const filters = new URLSearchParams();
    for (const { key, value } of activeFilters) {
      if (key !== excludedFilter) filters.set(key, value);
    }
    if (targetPage > 1) filters.set("page", String(targetPage));
    return filters.toString();
  }

  function resultsHref(targetPage: number, excludedFilter?: string) {
    const search = resultsQuery(targetPage, excludedFilter);
    return search ? `/asistencia?${search}` : "/asistencia";
  }

  const returnQuery = resultsQuery(page);

  return (
    <>
      <form
        key={JSON.stringify([query, department, party, date, status, sort, page])}
        action="/asistencia"
        method="get"
        role="search"
        aria-label="Buscar asistencia legislativa"
        className="mt-8 grid max-w-3xl gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6"
      >
        <div className="sm:col-span-2">
          <label htmlFor="attendance-query" className="block font-semibold text-slate-950">
            Nombre, partido o departamento
          </label>
          <input
            id="attendance-query"
            name="q"
            type="search"
            maxLength={120}
            defaultValue={query}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="attendance-date" className="block font-semibold text-slate-950">
            Fecha de sesión
          </label>
          <select
            id="attendance-date"
            name="date"
            defaultValue={validDate ? date : ""}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          >
            <option value="">Todas las fechas</option>
            {validDate && !publishedDates.has(date) && (
              <option value={date}>{formatAttendanceDate(date)} (sin registros)</option>
            )}
            {dateOptions.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="attendance-status" className="block font-semibold text-slate-950">
            Estado general
          </label>
          <select
            id="attendance-status"
            name="status"
            defaultValue={status}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          >
            <option value="">Todos los estados</option>
            {Object.entries(attendanceStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="attendance-department" className="block font-semibold text-slate-950">
            Departamento o circunscripción
          </label>
          <select
            id="attendance-department"
            name="department"
            defaultValue={departments.has(department) ? department : ""}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          >
            <option value="">Todos según la fuente</option>
            {departmentOptions.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="attendance-party" className="block font-semibold text-slate-950">
            Partido político
          </label>
          <select
            id="attendance-party"
            name="party"
            defaultValue={parties.has(party) ? party : ""}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          >
            <option value="">Todos los partidos</option>
            {partyOptions.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="attendance-sort" className="block font-semibold text-slate-950">
            Orden de los resultados
          </label>
          <select
            id="attendance-sort"
            name="sort"
            defaultValue={sort === "reciente" ? sort : ""}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
          >
            <option value="">Orden de publicación</option>
            <option value="reciente">Sesiones más recientes primero</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-900"
          >
            Buscar asistencia
          </button>
          {(activeFilters.length > 0 || pageValue || filterError) && (
            <Link className="font-semibold text-blue-700 underline underline-offset-4" href="/asistencia">
              Limpiar filtros
            </Link>
          )}
        </div>
      </form>

      {filterError ? (
        <p role="alert" className="mt-6 max-w-3xl rounded-lg border border-red-200 bg-red-50 p-4 text-red-950">
          {filterError}
        </p>
      ) : (
        <>
          {activeFilters.length > 0 && (
            <section aria-labelledby="attendance-active-filters" className="mt-6 max-w-3xl">
              <h2 id="attendance-active-filters" className="text-sm font-semibold text-slate-950">
                Filtros aplicados
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {activeFilters.map(({ key, label, name }) => (
                  <li key={key} className="max-w-full">
                    <Link
                      href={resultsHref(1, key)}
                      prefetch={false}
                      className="inline-flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-blue-700 hover:bg-slate-100"
                    >
                      <span className="sr-only">Quitar </span>
                      <span className="min-w-0 break-all">{name} · {label}</span>
                      <span aria-hidden="true">×</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p role="status" aria-live="polite" className="mt-6 max-w-3xl text-sm text-slate-700">
            {records.length > 0
              ? `Mostrando ${start + 1}–${start + visibleRecords.length} de ${records.length} registros.`
              : "0 registros de asistencia."}
          </p>
          {records.length === 0 ? (
            <p className="mt-4 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
              No hay registros que coincidan con estos filtros.
            </p>
          ) : (
            <ul className="mt-4 max-w-3xl space-y-3">
              {visibleRecords.map(({ record }) => (
                <li
                  key={`${record.representative}:${record.date}`}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h2 className="font-semibold text-slate-950">{record.representative}</h2>
                  <p className="mt-1 text-sm text-slate-700">
                    {record.party} · {record.department}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {record.date} · {getAttendanceStatusLabel(record.status)}
                  </p>
                  <Link
                    prefetch={false}
                    className="mt-3 inline-block font-semibold text-blue-700 underline underline-offset-4"
                    href={{
                      pathname: `/asistencia/${slugifyRepresentative(record.representative)}/${record.date}`,
                      query: returnQuery ? { regreso: returnQuery } : undefined,
                    }}
                  >
                    Abrir detalle
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {pageCount > 1 && (
            <nav aria-label="Paginación de asistencia" className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              {page > 1 && (
                <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(page - 1)}>
                  Anterior
                </Link>
              )}
              <span>Página {page} de {pageCount}</span>
              {page < pageCount && (
                <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(page + 1)}>
                  Siguiente
                </Link>
              )}
            </nav>
          )}
        </>
      )}

      <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-600">
        Fuente: Cámara de Representantes, “ASISTENCIA HONORABLES REPRESENTANTES
        SESIONES PLENARIAS”, Datos.gov.co. Esta publicación usa una adaptación
        minimizada: conserva nombre público, partido, departamento, fecha y estado
        general, y excluye excusas y resoluciones originales.{" "}
        <a
          className="underline"
          href="https://www.datos.gov.co/d/48i3-vuny"
          target="_blank"
          rel="noreferrer"
        >
          Consultar la ficha oficial
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
        {" "}
        <a
          className="underline"
          href="https://creativecommons.org/licenses/by-sa/4.0/deed.es"
          target="_blank"
          rel="noreferrer"
        >
          Licencia CC BY-SA 4.0
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
        . Citar fuente y entidad, indicar esta adaptación y compartir la adaptación
        bajo CC BY-SA 4.0 o una licencia compatible.
      </p>
    </>
  );
}
