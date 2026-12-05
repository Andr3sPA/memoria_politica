import { canonicalMetadata } from "@/app/production-origin";
import type { Metadata } from "next";
import Link from "next/link";
import source from "@/data/manifests/48i3-vuny.json";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { attendanceStatusLabels, formatAttendanceDate, summarizeAttendanceByDate } from "../attendance-utils.mjs";

export const metadata: Metadata = {
  ...canonicalMetadata("/asistencia/sesiones"),
  title: "Asistencia por fecha de sesión",
  description: "Conteos de registros publicados de asistencia a plenarias de la Cámara de Representantes.",
};

const sessions = summarizeAttendanceByDate(publishedAttendance.records);
const statuses = Object.keys(attendanceStatusLabels) as (keyof typeof attendanceStatusLabels)[];

export default function AttendanceSessionsPage() {
  return (
    <main id="contenido-principal" tabIndex={-1} className="mx-auto w-full max-w-5xl px-6 py-12 sm:px-10 sm:py-16">
      <Link href="/asistencia" className="font-semibold text-blue-700 underline underline-offset-4">
        Volver a asistencia
      </Link>
      <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
        Asistencia por fecha de sesión
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-700">
        Los conteos corresponden a los registros publicados por fecha. La cobertura
        depende del conjunto de datos de la Cámara de Representantes. Selecciona
        un estado para consultar sus registros en esa fecha.
      </p>
      {sessions.length > 0 && (
        <p className="mt-4 text-sm text-slate-700">
          <a href="/asistencia/descarga" download className="font-semibold text-blue-700 underline underline-offset-4">
            Descargar registros de asistencia (CSV)
          </a>
          {" · "}
          <a href="/asistencia/datos.json" download className="font-semibold text-blue-700 underline underline-offset-4">
            Descargar registros de asistencia (JSON)
          </a>
          {" · Adaptación minimizada bajo "}
          <a href={source.rights.licenseUrl} className="text-blue-700 underline underline-offset-4">CC BY-SA 4.0</a>
        </p>
      )}

      {sessions.length === 0 ? (
        <p className="mt-6 text-slate-700">No hay fechas de sesión publicadas.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {sessions.map(({ date, total, counts }) => {
            const dateLabel = formatAttendanceDate(date);
            return (
              <li key={date} className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-slate-950">
                  <Link
                    href={`/asistencia?date=${date}`}
                    prefetch={false}
                    className="text-blue-700 underline underline-offset-4"
                  >
                    <time dateTime={date}>{dateLabel}</time>
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-slate-700">{total} registros publicados</p>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-200 pt-4 text-sm">
                  {statuses.map((status) => (
                    <div key={status} className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <dt className="text-slate-700">
                        {counts[status] > 0 ? (
                          <Link
                            href={{ pathname: "/asistencia", query: { date, status } }}
                            prefetch={false}
                            className="font-semibold text-blue-700 underline underline-offset-4"
                          >
                            {attendanceStatusLabels[status]}
                            <span className="sr-only"> · {dateLabel}</span>
                          </Link>
                        ) : (
                          attendanceStatusLabels[status]
                        )}
                      </dt>
                      <dd className="font-semibold tabular-nums text-slate-950">{counts[status]}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={`/asistencia/descarga/${date}`}
                  download
                  className="mt-4 inline-block text-sm font-semibold text-blue-700 underline underline-offset-4"
                >
                  Descargar CSV de la sesión
                  <span className="sr-only"> del {dateLabel}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 max-w-3xl text-sm leading-6 text-slate-700">
        Conteos derivados de «{source.source.title}», publicado por {source.source.publisher} en Datos.gov.co.{" "}
        <a href={source.source.catalogUrl} className="text-blue-700 underline underline-offset-4">Ficha oficial</a>
        {" · "}
        <a href={source.rights.licenseUrl} className="text-blue-700 underline underline-offset-4">Licencia CC BY-SA 4.0</a>
      </p>
    </main>
  );
}
