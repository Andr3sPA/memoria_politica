import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { canonicalMetadata } from "@/app/production-origin";
import source from "@/data/manifests/48i3-vuny.json";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import {
  findAttendanceRecord,
  findRelatedAttendanceRecords,
  getAttendanceStatusLabel,
} from "@/app/asistencia/attendance-utils.mjs";

type AttendanceDetailProps = {
  params: Promise<{ representative: string; date: string }>;
  searchParams: Promise<{ regreso?: string | string[] }>;
};

type AttendanceRecord = (typeof publishedAttendance.records)[number];

function groupAttendanceBy(field: "date" | "representative") {
  const groups = new Map<string, AttendanceRecord[]>();
  for (const record of publishedAttendance.records) {
    const key = record[field];
    const group = groups.get(key);
    if (group) {
      group.push(record);
    } else {
      groups.set(key, [record]);
    }
  }
  return groups;
}

const attendanceByDate = groupAttendanceBy("date");
const attendanceByRepresentative = groupAttendanceBy("representative");

const getDetailRecord = cache((representative: string, date: string) => {
  try {
    return findAttendanceRecord(attendanceByDate.get(date) ?? [], representative, date);
  } catch {
    return undefined;
  }
});

export async function generateMetadata({ params }: AttendanceDetailProps): Promise<Metadata> {
  const { representative, date } = await params;
  const record = getDetailRecord(representative, date);
  if (!record) {
    return { title: "Registro de asistencia no encontrado", robots: { index: false } };
  }

  return {
    ...canonicalMetadata(`/asistencia/${representative}/${date}`),
    title: `Asistencia de ${record.representative} · ${date}`,
    description: "Registro de asistencia a una sesión plenaria de la Cámara de Representantes.",
  };
}

export default function AttendanceDetailPage({ params, searchParams }: AttendanceDetailProps) {
  return (
    <Suspense
      fallback={
        <p role="status" className="mx-auto mt-16 max-w-3xl px-6 text-sm text-slate-700">
          Cargando detalle de asistencia…
        </p>
      }
    >
      <AttendanceDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function AttendanceDetail({ params, searchParams }: AttendanceDetailProps) {
  const { representative, date } = await params;
  const record = getDetailRecord(representative, date);
  if (!record) {
    notFound();
  }

  const { regreso } = await searchParams;
  const returnQuery = typeof regreso === "string" && regreso.length <= 4096
    ? new URLSearchParams(regreso).toString()
    : "";
  const returnHref = returnQuery ? `/asistencia?${returnQuery}` : "/asistencia";
  const relatedRecords = findRelatedAttendanceRecords(
    attendanceByRepresentative.get(record.representative) ?? [],
    record,
  );

  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-16 sm:px-10"
    >
      <nav aria-label="Navegación de regreso" className="mb-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href={returnHref}
        >
          {returnQuery ? "Volver a los resultados" : "Volver a asistencia"}
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href={`/asistencia?date=${date}`}
        >
          Ver registros de esta fecha
        </Link>
      </nav>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          Asistencia legislativa · {record.date}
        </p>
        <h1 className="mt-3 text-balance text-3xl font-bold text-slate-950 sm:text-4xl">
          {record.representative}
        </h1>
        <dl className="mt-8 grid gap-6 border-t border-slate-200 pt-6">
          <div>
            <dt className="font-semibold text-slate-950">Partido</dt>
            <dd className="mt-1 text-slate-700">
              <Link
                href={{ pathname: "/asistencia", query: { date, party: record.party } }}
                prefetch={false}
                className="font-semibold text-blue-700 underline underline-offset-4"
              >
                <span className="sr-only">Ver registros del partido </span>
                {record.party}
                <span className="sr-only"> en esta sesión</span>
              </Link>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-950">Departamento o circunscripción</dt>
            <dd className="mt-1 text-slate-700">
              <Link
                href={{ pathname: "/asistencia", query: { date, department: record.department } }}
                prefetch={false}
                className="font-semibold text-blue-700 underline underline-offset-4"
              >
                <span className="sr-only">Ver registros de la circunscripción </span>
                {record.department}
                <span className="sr-only"> en esta sesión</span>
              </Link>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-950">Estado general</dt>
            <dd className="mt-1 text-slate-700">
              {getAttendanceStatusLabel(record.status)}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-950">Fecha de sesión</dt>
            <dd className="mt-1 text-slate-700"><time dateTime={record.date}>{record.date}</time></dd>
          </div>
        </dl>
        <p className="mt-8 text-sm leading-6 text-slate-600">
          Adaptación minimizada de «{source.source.title}», publicada por {source.source.publisher} en Datos.gov.co.{" "}
          <a className="text-blue-700 underline underline-offset-4" href={source.source.catalogUrl}>Ficha oficial</a>
          {" · "}
          <a className="text-blue-700 underline underline-offset-4" href={source.rights.licenseUrl}>Licencia CC BY-SA 4.0</a>
        </p>
      </article>
      {relatedRecords.length > 0 && (
        <section aria-labelledby="related-attendance-title" className="mt-8">
          <h2 id="related-attendance-title" className="text-xl font-semibold text-slate-950">
            Otras fechas de asistencia
          </h2>
          <p className="mt-2 text-sm text-slate-700">
            Registros publicados con el mismo nombre y departamento o circunscripción.
          </p>
          <ul className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4">
            {relatedRecords.map((related) => (
              <li key={related.date} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <Link
                  href={{
                    pathname: `/asistencia/${representative}/${related.date}`,
                    query: returnQuery ? { regreso: returnQuery } : undefined,
                  }}
                  prefetch={false}
                  className="font-semibold text-blue-700 underline underline-offset-4"
                >
                  <time dateTime={related.date}>{related.date}</time>
                </Link>
                <span className="text-sm text-slate-700">{getAttendanceStatusLabel(related.status)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
