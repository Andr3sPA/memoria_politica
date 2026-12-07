import { canonicalMetadata } from "@/app/production-origin";
import Link from "next/link";
import { publishedAttendance } from "@/data/published-attendance.mjs";

export const metadata = canonicalMetadata("/");

const attendanceCount = publishedAttendance.records.length;
const sessionCount = new Set(publishedAttendance.records.map(({ date }) => date)).size;
const formatCount = new Intl.NumberFormat("es-CO");

export default function Home() {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 sm:px-10 sm:py-20"
    >
      <header className="max-w-3xl">
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          Memoria política con fuentes verificables
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
          Consulta información política colombiana y revisa sus fuentes, su cobertura
          y sus condiciones de reutilización.
        </p>
      </header>

      {attendanceCount > 0 && (
        <section
          aria-labelledby="attendance-title"
          className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
        >
          <h2 id="attendance-title" className="text-2xl font-bold tracking-tight text-slate-950">
            Asistencia a sesiones plenarias
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-slate-700">
            {formatCount.format(attendanceCount)} {attendanceCount === 1 ? "registro publicado" : "registros publicados"} de
            la Cámara de Representantes {sessionCount === 1 ? "en una fecha" : `en ${formatCount.format(sessionCount)} fechas`}.
            Explora los registros por representante, fecha, estado o circunscripción.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/asistencia"
              className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-900"
            >
              Consultar asistencia
            </Link>
            <Link
              href="/asistencia/sesiones"
              className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900"
            >
              Ver resumen por sesión
            </Link>
          </div>
        </section>
      )}

      <nav aria-label="Explorar el proyecto" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900" href="/fuentes">
          Fuentes oficiales
        </Link>
        <Link className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900" href="/perfiles">
          Perfiles de representantes
        </Link>
        <Link className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900" href="/metodo">
          Metodología
        </Link>
        <Link className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900" href="/consulta">
          Consulta general
        </Link>
        <Link className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900" href="/estado">
          Estado del proyecto
        </Link>
      </nav>
    </main>
  );
}
