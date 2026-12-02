import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { slugifyRepresentative } from "./attendance-utils.mjs";

export const metadata: Metadata = {
  title: "Asistencia legislativa",
  description:
    "Consulta pública minimizada de asistencia de Representantes a sesiones plenarias.",
};

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
  date?: string | string[];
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
          href="/fuentes"
        >
          Revisar fuentes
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
  const validStatuses = ["asistio", "no_asistio", "excusa", "no_reportado"];
  const repeatedParameter =
    Array.isArray(params.q) ||
    Array.isArray(params.status) ||
    Array.isArray(params.date);
  const invalidStatus = status !== "" && !validStatuses.includes(status);
  const validDate =
    date === "" ||
    (/^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !Number.isNaN(new Date(`${date}T00:00:00.000Z`).getTime()));
  const filterError = repeatedParameter
    ? "Usa un solo valor para cada filtro."
    : invalidStatus
      ? "El estado seleccionado no está disponible."
      : !validDate
        ? "La fecha debe usar el formato AAAA-MM-DD."
        : undefined;

  const normalizedQuery = normalize(query);
  const records = publishedAttendance.records.filter((record) => {
    if (status && record.status !== status) {
      return false;
    }
    if (date && record.date !== date) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = normalize(
      `${record.representative} ${record.party} ${record.department}`,
    );
    return normalizedQuery
      .split(/\s+/)
      .every((term) => searchable.includes(term));
  });

  return (
    <>
      <form
        action="/asistencia"
        method="get"
        role="search"
        aria-label="Buscar asistencia legislativa"
        className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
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
        <label htmlFor="attendance-date" className="mt-4 block font-semibold text-slate-950">
          Fecha de sesión
        </label>
        <input
          id="attendance-date"
          name="date"
          type="date"
          defaultValue={date}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
        />
        <label htmlFor="attendance-status" className="mt-4 block font-semibold text-slate-950">
          Estado general
        </label>
        <select
          id="attendance-status"
          name="status"
          defaultValue={status}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950"
        >
          <option value="">Todos los estados</option>
          {validStatuses.map((value) => (
            <option key={value} value={value}>
              {value.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="mt-4 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-900"
        >
          Buscar asistencia
        </button>
      </form>

      {filterError ? (
        <p role="alert" className="mt-6 max-w-3xl rounded-lg border border-red-200 bg-red-50 p-4 text-red-950">
          {filterError}
        </p>
      ) : (
        <>
          <p role="status" aria-live="polite" className="mt-6 max-w-3xl text-sm text-slate-700">
            {records.length} registros minimizados de asistencia.
          </p>
          {records.length === 0 ? (
            <p className="mt-4 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
              No hay registros que coincidan con estos filtros.
            </p>
          ) : (
            <ul className="mt-4 max-w-3xl space-y-3">
              {records.slice(0, 100).map((record) => (
                <li
                  key={`${record.representative}:${record.date}`}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h2 className="font-semibold text-slate-950">{record.representative}</h2>
                  <p className="mt-1 text-sm text-slate-700">
                    {record.party} · {record.department}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {record.date} · {record.status.replaceAll("_", " ")}
                  </p>
                  <Link
                    className="mt-3 inline-block font-semibold text-blue-700 underline underline-offset-4"
                    href={`/asistencia/${encodeURIComponent(slugifyRepresentative(record.representative))}/${encodeURIComponent(record.date)}`}
                  >
                    Abrir detalle
                  </Link>
                </li>
              ))}
            </ul>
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
