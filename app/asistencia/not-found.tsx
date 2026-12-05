import Link from "next/link";

export default function AttendanceNotFound() {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:px-10"
    >
      <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
        Registro de asistencia no encontrado
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
        Puedes buscar por nombre en el listado de asistencia o elegir una fecha
        en el resumen de sesiones publicadas.
      </p>
      <nav aria-label="Opciones de asistencia" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link href="/asistencia" className="font-semibold text-blue-700 underline underline-offset-4">
          Volver al listado de asistencia
        </Link>
        <Link href="/asistencia/sesiones" className="font-semibold text-blue-700 underline underline-offset-4">
          Ver resumen de sesiones
        </Link>
      </nav>
    </main>
  );
}
