import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Estado del proyecto",
  description:
    "Estado público de desarrollo, integración de datos y preparación de despliegue.",
};

export default function StatusPage() {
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

      <header className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
          Estado público
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Estado del MVP
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Esta página resume qué existe hoy y qué falta antes de considerar el
          proyecto listo para publicar datos o desplegarse en Vercel.
        </p>
      </header>

      <div className="mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
        <section
          aria-labelledby="available-title"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
            Disponible
          </p>
          <h2 id="available-title" className="mt-3 text-xl font-semibold text-slate-950">
            Fundación verificable
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-700">
            <li>
              Páginas públicas de inicio, fuentes y metodología, con búsqueda en el
              directorio de fuentes.
            </li>
            <li>Manifiestos de procedencia validados localmente.</li>
            <li>Esquema de registros normalizados validado localmente; sin registros importados.</li>
            <li>Interfaz pública de consulta con filtros; todavía sin registros aprobados.</li>
            <li>Navegación accesible y página 404 personalizada.</li>
          </ul>
        </section>

        <section
          aria-labelledby="pending-title"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-amber-800">
            Pendiente
          </p>
          <h2 id="pending-title" className="mt-3 text-xl font-semibold text-slate-950">
            Integración de datos
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            No se han integrado conjuntos de datos ni hay registros disponibles para
            consulta pública. La interfaz solo muestra el estado vacío hasta que se
            aprueben derechos, calidad y privacidad y se importen registros autorizados;
            el buscador de fuentes solo revisa fichas documentadas.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="deployment-title"
        className="mt-8 max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-900">
          Decisión de despliegue
        </p>
        <h2 id="deployment-title" className="mt-3 text-2xl font-semibold text-slate-950">
          No desplegar todavía
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          El esqueleto compila sin credenciales, pero aún no integra el componente
          esencial de consulta con datos aprobados. No se modificó el archivo real
          de variables de entorno. Las variables futuras quedan documentadas en
          <code className="ml-1 rounded bg-white px-1 py-0.5 text-sm">.env.example</code>
          {" "}sin introducir valores.
        </p>
      </section>

      <nav aria-label="Páginas relacionadas" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/fuentes"
        >
          Consultar fuentes oficiales
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/metodo"
        >
          Consultar la metodología
        </Link>
      </nav>
    </main>
  );
}
