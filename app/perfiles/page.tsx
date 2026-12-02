import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { publishedData } from "@/data/published-records.mjs";
import {
  DEFAULT_QUERY_LIMIT,
  MAX_QUERY_OFFSET,
  queryPoliticalRecords,
} from "@/scripts/political-record-query.mjs";

export const metadata: Metadata = {
  title: "Perfiles públicos",
  description:
    "Directorio vacío de perfiles aprobados, sin datos simulados ni consultas externas.",
};

type SearchParams = Promise<{ q?: string | string[]; page?: string | string[] }>;
const MAX_PAGE = Math.floor(MAX_QUERY_OFFSET / DEFAULT_QUERY_LIMIT) + 1;

function getSingleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function buildProfilesHref(query: string, page: number) {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const search = params.toString();
  return search ? `/perfiles?${search}` : "/perfiles";
}

export default function ProfilesPage({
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
          Directorio público
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Perfiles públicos
        </h1>
        <p className="mt-6 text-lg leading-7 text-slate-700">
          Este directorio solo puede mostrar perfiles normalizados aprobados con fuente,
          derechos, calidad y privacidad verificadas.
        </p>
      </header>

      <Suspense
        fallback={
          <p role="status" className="mt-8 text-slate-700">
            Preparando el directorio.
          </p>
        }
      >
        <PublishedProfiles searchParams={searchParams} />
      </Suspense>

      <nav aria-label="Páginas relacionadas" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href="/consulta"
        >
          Consultar registros
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href="/fuentes"
        >
          Revisar fuentes
        </Link>
      </nav>
    </main>
  );
}

async function PublishedProfiles({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawQuery = getSingleValue(params.q).trim();
  const query = rawQuery.slice(0, 120);
  const rawPage = getSingleValue(params.page);
  const invalidPage =
    rawPage !== "" &&
    (!/^\d+$/.test(rawPage) ||
      !Number.isSafeInteger(Number(rawPage)) ||
      Number(rawPage) < 1 ||
      Number(rawPage) > MAX_PAGE);
  const page = rawPage === "" || invalidPage ? 1 : Number(rawPage);
  const repeatedParameter = Array.isArray(params.q) || Array.isArray(params.page);
  const filterError = repeatedParameter
    ? "Usa un solo valor para cada filtro."
    : rawQuery.length > 120
      ? "La búsqueda admite hasta 120 caracteres."
      : invalidPage
        ? `La página debe ser un entero entre 1 y ${MAX_PAGE}.`
        : undefined;

  const offset = (page - 1) * DEFAULT_QUERY_LIMIT;
  const result = queryPoliticalRecords(
    publishedData.records,
    publishedData.manifests,
    {
      q: query,
      type: "profile",
      limit: DEFAULT_QUERY_LIMIT,
      offset,
    },
  );
  const pageOutOfRange = offset >= result.total && result.total > 0;

  return (
    <>
      <form
        action="/perfiles"
        method="get"
        role="search"
        aria-label="Buscar perfiles públicos"
        className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label htmlFor="profile-query" className="block font-semibold text-slate-950">
          Nombre o palabras clave
        </label>
        <input
          id="profile-query"
          name="q"
          type="search"
          maxLength={120}
          autoComplete="off"
          defaultValue={query}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
        />
        <button
          type="submit"
          className="mt-4 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-900"
        >
          Buscar perfiles
        </button>
        {query && (
          <Link
            className="ml-4 font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
            href="/perfiles"
          >
            Limpiar búsqueda
          </Link>
        )}
      </form>

      {filterError && (
        <p role="alert" className="mt-6 max-w-3xl rounded-lg border border-red-200 bg-red-50 p-4 text-red-950">
          {filterError}
        </p>
      )}

      <p role="status" aria-live="polite" className="mt-6 max-w-3xl text-sm text-slate-700">
        {pageOutOfRange
          ? `No hay perfiles en la página ${page}; hay ${result.total} perfiles en total.`
          : `${result.total} perfiles públicos aprobados.`}
      </p>

      {publishedData.records.length === 0 ? (
        <p className="mt-4 max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 p-6 leading-7 text-slate-800">
          Todavía no hay perfiles aprobados disponibles. Los candidatos oficiales siguen
          pendientes de revisión de derechos, calidad y privacidad; no se muestran datos
          simulados ni perfiles sin procedencia.
        </p>
      ) : pageOutOfRange ? (
        <p className="mt-4 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
          Esa página está fuera del rango disponible.
        </p>
      ) : result.items.length === 0 ? (
        <p className="mt-4 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
          No hay perfiles aprobados que coincidan con esta búsqueda.
        </p>
      ) : (
        <ul className="mt-4 max-w-3xl space-y-4">
          {result.items.map((record) => (
            <li
              key={`${record.source.manifestId}:${record.source.recordId}`}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">
                Perfil · {record.date}
              </p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">
                {record.title}
              </h2>
              <Link
                className="mt-4 inline-block font-semibold text-blue-700 underline underline-offset-4"
                href={`/consulta/${encodeURIComponent(record.id)}`}
              >
                Abrir detalle verificado
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
