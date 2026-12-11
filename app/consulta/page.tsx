import { canonicalMetadata } from "@/app/production-origin";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { publishedData } from "@/data/published-records.mjs";
import { summarizeRecordFilters } from "./filter-summary.mjs";
import {
  DEFAULT_QUERY_LIMIT,
  MAX_QUERY_OFFSET,
  queryPoliticalRecords,
} from "@/scripts/political-record-query.mjs";

export const metadata: Metadata = {
  ...canonicalMetadata("/consulta"),
  title: "Consultar registros",
  description:
    "Consulta registros políticos publicados únicamente después de verificar fuente, derechos, calidad y privacidad.",
};

type SearchParams = Promise<{
  q?: string | string[];
  type?: string | string[];
  fromDate?: string | string[];
  throughDate?: string | string[];
  page?: string | string[];
}>;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PAGE = Math.floor(MAX_QUERY_OFFSET / DEFAULT_QUERY_LIMIT) + 1;
const publishedRecordTypes = [
  ...new Set(publishedData.records.map((record) => record.type)),
].sort();

function isValidDate(value: string) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function getSingleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function buildRecordsHref(
  query: string,
  type: string,
  fromDate: string,
  throughDate: string,
  page: number,
) {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  if (type) {
    params.set("type", type);
  }
  if (fromDate) {
    params.set("fromDate", fromDate);
  }
  if (throughDate) {
    params.set("throughDate", throughDate);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const search = params.toString();
  return search ? `/consulta?${search}` : "/consulta";
}

export default function RecordsPage({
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
          Consulta pública
        </p>
        <h1 className="page-title text-balance">
          Registros políticos
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Busca solo registros cuya fuente, derechos, calidad y privacidad hayan sido
          aprobados. Cada resultado muestra su procedencia; los directorios de perfiles
          y asistencia tienen búsquedas propias.
        </p>
      </header>

      <nav aria-label="Elegir una herramienta" className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/perfiles"
        >
          Buscar perfiles de representantes
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/asistencia"
        >
          Consultar asistencia legislativa
        </Link>
      </nav>

      <Suspense
        fallback={
          <p role="status" className="mt-8 max-w-3xl text-slate-700">
            Preparando la consulta.
          </p>
        }
      >
        <PublishedRecordSearch searchParams={searchParams} />
      </Suspense>

      <nav aria-label="Información sobre los registros" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/fuentes"
        >
          Revisar el directorio de fuentes
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/estado"
        >
          Consultar el estado del proyecto
        </Link>
      </nav>
    </main>
  );
}

async function PublishedRecordSearch({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawQuery = getSingleValue(params.q).trim();
  const query = rawQuery.slice(0, 120);
  const type = getSingleValue(params.type);
  const fromDate = getSingleValue(params.fromDate);
  const throughDate = getSingleValue(params.throughDate);
  const rawPage = getSingleValue(params.page);
  const invalidPage =
    rawPage !== "" &&
    (!/^\d+$/.test(rawPage) ||
      !Number.isSafeInteger(Number(rawPage)) ||
      Number(rawPage) < 1 ||
      Number(rawPage) > MAX_PAGE);
  const page = rawPage === "" || invalidPage ? 1 : Number(rawPage);
  const repeatedParameter =
    Array.isArray(params.q) ||
    Array.isArray(params.type) ||
    Array.isArray(params.fromDate) ||
    Array.isArray(params.throughDate) ||
    Array.isArray(params.page);
  const invalidDate =
    (fromDate !== "" && !isValidDate(fromDate)) ||
    (throughDate !== "" && !isValidDate(throughDate));
  const reversedDateRange =
    !invalidDate && fromDate !== "" && throughDate !== "" && fromDate > throughDate;
  const unavailableType = type !== "" && !publishedRecordTypes.includes(type);
  const filterError = repeatedParameter
    ? "Usa un solo valor para cada filtro."
    : rawQuery.length > 120
      ? "La búsqueda admite hasta 120 caracteres."
      : unavailableType
        ? "El tipo seleccionado no está disponible en los registros aprobados."
      : invalidDate
        ? "Introduce fechas válidas en el formato AAAA-MM-DD."
        : reversedDateRange
          ? "La fecha inicial no puede ser posterior a la fecha final."
          : invalidPage
            ? `La página debe ser un entero entre 1 y ${MAX_PAGE}.`
          : undefined;
  const filterSummary = summarizeRecordFilters({
    q: query,
    type,
    fromDate,
    throughDate,
    page,
  });

  return (
    <>
      <form
        action="/consulta"
        method="get"
        role="search"
        aria-label="Buscar registros políticos"
        className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label htmlFor="record-query" className="block font-semibold text-slate-950">
          Palabras clave
        </label>
        <input
          id="record-query"
          name="q"
          type="search"
          maxLength={120}
          autoComplete="off"
          defaultValue={query}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="record-type" className="block font-semibold text-slate-950">
              Tipo de registro
            </label>
            <select
              id="record-type"
              name="type"
              defaultValue={type}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
            >
              <option value="">Todos los tipos</option>
              {publishedRecordTypes.map((recordType) => (
                <option key={recordType} value={recordType}>
                  {recordType}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-slate-600">
              Las opciones provienen únicamente de registros aprobados.
            </p>
          </div>
          <div>
            <label htmlFor="record-from-date" className="block font-semibold text-slate-950">
              Desde
            </label>
            <input
              id="record-from-date"
              name="fromDate"
              type="date"
              defaultValue={fromDate}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
            />
          </div>
          <div>
            <label htmlFor="record-through-date" className="block font-semibold text-slate-950">
              Hasta
            </label>
            <input
              id="record-through-date"
              name="throughDate"
              type="date"
              defaultValue={throughDate}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
            />
          </div>
        </div>
        <button
          type="submit"
          className="site-button mt-4"
        >
          Buscar registros
        </button>
      </form>

      <div
        aria-live="polite"
        className="mt-4 max-w-3xl flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
      >
        <p>
          {filterError
            ? "No se pudieron aplicar los filtros."
            : filterSummary.text}
        </p>
        {(filterSummary.hasActiveFilters || filterError) && (
          <Link
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
            href="/consulta"
          >
            Limpiar todos los filtros
          </Link>
        )}
      </div>

      {filterError ? (
        <p role="alert" className="mt-6 max-w-3xl rounded-lg border border-amber-300 bg-amber-50 p-4 text-slate-800">
          {filterError}
        </p>
      ) : (
        <PublishedResults
          query={query}
          type={type}
          fromDate={fromDate}
          throughDate={throughDate}
          page={page}
        />
      )}
    </>
  );
}

function PublishedResults({
  query,
  type,
  fromDate,
  throughDate,
  page,
}: {
  query: string;
  type: string;
  fromDate: string;
  throughDate: string;
  page: number;
}) {
  const offset = (page - 1) * DEFAULT_QUERY_LIMIT;
  const result = queryPoliticalRecords(
    publishedData.records,
    publishedData.manifests,
    {
      q: query,
      ...(type ? { type } : {}),
      ...(fromDate ? { fromDate } : {}),
      ...(throughDate ? { throughDate } : {}),
      limit: DEFAULT_QUERY_LIMIT,
      offset,
    },
  );
  const totalPages = Math.ceil(result.total / result.limit);
  const pageOutOfRange = page > 1 && offset >= result.total;
  const lastAvailablePage = Math.max(1, Math.min(totalPages, MAX_PAGE));
  const hasPreviousPage = page > 1;
  const hasNextPage = page < MAX_PAGE && offset + result.limit < result.total;

  return (
    <section
      aria-label="Resultados de la consulta"
      aria-live="polite"
      className="mt-8 max-w-3xl"
    >
      <p role="status" className="text-sm text-slate-700">
        {pageOutOfRange
          ? `No hay registros en la página ${page}; hay ${result.total} registros en total.`
          : result.total === 0
            ? "0 registros verificados."
            : `Mostrando ${offset + 1}–${Math.min(offset + result.items.length, result.total)} de ${result.total} registros verificados.`}
      </p>
      {result.items.length === 0 && publishedData.records.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-6 leading-7 text-slate-800">
          <p>
            Todavía no hay registros aprobados disponibles para consulta general. No se
            muestran datos sin aprobar.
          </p>
          <p className="mt-3">
            Los perfiles minimizados de representantes se publican por separado y tienen
            su propia búsqueda:{" "}
            <Link
              className="font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950"
              href="/perfiles"
            >
              consultar perfiles públicos
            </Link>
            .
          </p>
        </div>
      ) : pageOutOfRange ? (
        <p className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 leading-7 text-slate-700">
          Esa página está fuera del rango de resultados. Vuelve a la última página
          disponible para estos filtros.
        </p>
      ) : result.items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 leading-7 text-slate-700">
          No hay registros aprobados que coincidan con estos filtros. Puedes modificar
          la búsqueda o revisar el directorio de fuentes.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {result.items.map((record) => {
            const manifest = publishedData.manifests.find(
              (entry) => entry.id === record.source.manifestId,
            );
            if (!manifest) {
              throw new Error(
                `No se encontró el manifiesto ${record.source.manifestId} para mostrar su procedencia.`,
              );
            }

            return (
              <li
                key={`${record.source.manifestId}:${record.source.recordId}`}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <article>
                  <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">
                    {record.type} · {record.date}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-950">
                    {record.title}
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-slate-700">
                    Fuente: {manifest.source.publisher}, “{manifest.source.title}”.
                    Consulta verificada el {record.source.checkedAt}. Registro de
                    origen: {record.source.recordId}.
                  </p>
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    <Link
                      className="font-semibold text-blue-700 underline underline-offset-4"
                      href={`/consulta/${encodeURIComponent(record.id)}`}
                    >
                      Abrir detalle
                    </Link>
                    <a
                      className="font-semibold text-blue-700 underline underline-offset-4"
                      href={record.source.url}
                      rel="noreferrer"
                    >
                      Consultar registro original
                    </a>
                    <a
                      className="font-semibold text-blue-700 underline underline-offset-4"
                      href={manifest.source.catalogUrl}
                      rel="noreferrer"
                    >
                      Ficha de la fuente y licencia
                    </a>
                  </p>
                </article>
              </li>
            );
          })}
        </ul>
      )}
      {result.total > 0 && (
        <nav
          aria-label="Paginación de resultados"
          className="mt-6 flex flex-wrap items-center gap-4 text-sm"
        >
          {hasPreviousPage && (
            <Link
              className="font-semibold text-blue-700 underline underline-offset-4"
              href={buildRecordsHref(
                query,
                type,
                fromDate,
                throughDate,
                pageOutOfRange ? lastAvailablePage : page - 1,
              )}
            >
              {pageOutOfRange ? "Última página disponible" : "Anterior"}
            </Link>
          )}
          {!pageOutOfRange && (
            <span aria-current="page">
              Página {page} de {totalPages}
            </span>
          )}
          {hasNextPage && (
            <Link
              className="font-semibold text-blue-700 underline underline-offset-4"
              href={buildRecordsHref(query, type, fromDate, throughDate, page + 1)}
            >
              Siguiente
            </Link>
          )}
          {result.total > MAX_QUERY_OFFSET + result.limit && page === MAX_PAGE && (
            <p className="basis-full text-slate-700">
              Se alcanzó el límite de consulta; ajusta los filtros para acotar los
              resultados.
            </p>
          )}
        </nav>
      )}
    </section>
  );
}
