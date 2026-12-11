import { canonicalMetadata } from "@/app/production-origin";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { attendanceStatusLabels, formatAttendanceDate, getAttendanceStatusLabel, isAttendanceDate, slugifyRepresentative } from "./attendance-utils.mjs";
import {
  type AttendanceSearchParams,
  dateOptions,
  departments,
  departmentOptions,
  parties,
  partyOptions,
  publishedDates,
  searchAttendance,
} from "./attendance-search";

const attendanceCount = publishedAttendance.records.length;
const formatCount = new Intl.NumberFormat("es-CO");

export const metadata: Metadata = {
  ...canonicalMetadata("/asistencia"),
  title: "Asistencia legislativa",
  description:
    "Consulta pública minimizada de asistencia de Representantes a sesiones plenarias.",
};

type SearchParams = Promise<AttendanceSearchParams>;
const PAGE_SIZE = 20;

export default function AttendancePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="site-main"
    >
      <header className="page-intro max-w-3xl">
        <p className="page-eyebrow">
          Actividad pública
        </p>
        <h1 className="page-title text-balance">
          Asistencia a sesiones plenarias
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Consulta el registro minimizado de asistencia de Representantes por persona,
          fecha, partido o circunscripción. Se publica una categoría general; no se
          incluyen motivos médicos ni resoluciones.
        </p>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {formatCount.format(attendanceCount)} registros publicados · Fuente:
          Cámara de Representantes, Datos.gov.co · ficha consultada el{" "}
          <time dateTime={publishedAttendance.checkedAt.slice(0, 10)}>
            {publishedAttendance.checkedAt.slice(0, 10)}
          </time>
          {" · "}
          <Link
            href={{ pathname: "/fuentes", query: { q: publishedAttendance.sourceId } }}
            className="font-semibold text-blue-700 underline underline-offset-4"
          >
            Revisar fuente y licencia
          </Link>
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          <Link
            href="/asistencia/sesiones"
            className="font-semibold text-blue-700 underline underline-offset-4"
          >
            Ver asistencia por fecha de sesión
          </Link>
          <Link
            href="/perfiles"
            className="font-semibold text-blue-700 underline underline-offset-4"
          >
            Consultar perfiles de representantes
          </Link>
        </div>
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
  const { query, status, date, from, to, department, party, sort, pageValue, requestedPage, validDate, filterError, records } =
    searchAttendance(await searchParams);
  const pageCount = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const pageOutOfRange = records.length > 0 && requestedPage > pageCount;
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const visibleRecords = records.slice(start, start + PAGE_SIZE);

  const activeFilters = [
    { key: "q", value: query, label: query, name: "Búsqueda" },
    { key: "date", value: date, label: validDate ? formatAttendanceDate(date) : date, name: "Fecha" },
    { key: "from", value: from, label: isAttendanceDate(from) ? formatAttendanceDate(from) : from, name: "Desde" },
    { key: "to", value: to, label: isAttendanceDate(to) ? formatAttendanceDate(to) : to, name: "Hasta" },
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

  const firstPageQuery = resultsQuery(1);
  const returnQuery = page === 1 ? firstPageQuery : resultsQuery(page);
  const statusCounts = new Map<string, number>();
  if (!status) {
    for (const { record } of records) {
      statusCounts.set(record.status, (statusCounts.get(record.status) ?? 0) + 1);
    }
  }

  return (
    <>
      <form
        key={JSON.stringify([query, department, party, date, from, to, status, sort, page])}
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
        <details open={Boolean(from || to)} className="rounded-lg border border-slate-200 p-3 sm:col-span-2">
          <summary className="cursor-pointer font-semibold text-slate-950">Intervalo de fechas</summary>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-semibold text-slate-950">
              Desde
              <input
                type="date"
                name="from"
                defaultValue={isAttendanceDate(from) ? from : ""}
                className="mt-2 block w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="min-w-0 text-sm font-semibold text-slate-950">
              Hasta
              <input
                type="date"
                name="to"
                defaultValue={isAttendanceDate(to) ? to : ""}
                className="mt-2 block w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
          </div>
        </details>
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button
            type="submit"
            className="site-button"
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
            {pageOutOfRange
              ? `No hay registros en la página ${requestedPage}; hay ${records.length} registros en total.`
              : records.length > 0
              ? `Mostrando ${start + 1}–${start + visibleRecords.length} de ${records.length} registros.`
              : "0 registros de asistencia."}
          </p>
          {activeFilters.length > 0 && records.length > 0 && (
            <a
              href={`/asistencia/descarga/filtrada?${firstPageQuery}`}
              download
              className="mt-3 inline-block text-sm font-semibold text-blue-700 underline underline-offset-4"
            >
              Descargar resultados filtrados (CSV)
            </a>
          )}
          {statusCounts.size > 0 && (
            <section aria-labelledby="attendance-status-counts" className="mt-4 max-w-3xl rounded-xl border border-slate-200 bg-white p-4">
              <h2 id="attendance-status-counts" className="text-sm font-semibold text-slate-950">
                Resultados por estado
              </h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                {Object.entries(attendanceStatusLabels).map(([value, label]) => {
                  const count = statusCounts.get(value) ?? 0;
                  const params = new URLSearchParams(firstPageQuery);
                  params.set("status", value);
                  return (
                    <div key={value}>
                      <dt className="text-slate-700">
                        {count > 0 ? (
                          <Link
                            href={`/asistencia?${params}`}
                            prefetch={false}
                            className="font-semibold text-blue-700 underline underline-offset-4"
                          >
                            <span className="sr-only">Filtrar por estado </span>{label}
                          </Link>
                        ) : label}
                      </dt>
                      <dd className="mt-1 font-semibold tabular-nums text-slate-950">{count}</dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          )}
          {pageOutOfRange ? (
            <p className="mt-4 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
              La página solicitada está fuera del rango disponible.
            </p>
          ) : records.length === 0 ? (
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
                    <time dateTime={record.date}>{record.date}</time> · {getAttendanceStatusLabel(record.status)}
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
                    <span className="sr-only"> de {record.representative}, {formatAttendanceDate(record.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {(pageCount > 1 || pageOutOfRange) && (
            <nav aria-label="Paginación de asistencia" className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              {pageOutOfRange ? (
                <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(pageCount)}>
                  {records.length > 0 ? "Última página disponible" : "Volver a la primera página"}
                </Link>
              ) : (
                <>
                  {page > 2 && (
                    <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(1)}>
                      Primera
                    </Link>
                  )}
                  {page > 1 && (
                    <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(page - 1)}>
                      Anterior
                    </Link>
                  )}
                  <span aria-current="page">Página {page} de {pageCount}</span>
                  {page < pageCount && (
                    <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(page + 1)}>
                      Siguiente
                    </Link>
                  )}
                  {page < pageCount - 1 && (
                    <Link prefetch={false} className="font-semibold text-blue-700 underline underline-offset-4" href={resultsHref(pageCount)}>
                      Última
                    </Link>
                  )}
                </>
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
