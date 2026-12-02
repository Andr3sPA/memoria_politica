import Link from "next/link";

export default function Home() {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-16 sm:px-10"
    >
      <section className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
          Proyecto en formación
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          Memoria política con fuentes verificables
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
          Un espacio público para organizar y consultar información política colombiana
          sin publicar cifras ni afirmaciones antes de comprobar su procedencia.
        </p>
        <p className="mt-6">
          <Link
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
            href="/fuentes"
          >
            Consultar fuentes oficiales
          </Link>
        </p>
        <p className="mt-3">
          <Link
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
            href="/metodo"
          >
            Conocer la metodología
          </Link>
        </p>
        <p className="mt-3">
          <Link
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
            href="/consulta"
          >
            Consultar registros políticos aprobados
          </Link>
        </p>
        <p className="mt-3">
          <Link
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
            href="/estado"
          >
            Ver el estado del proyecto
          </Link>
        </p>
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Estado actual</h2>
          <p className="mt-2 leading-7 text-slate-700">
            La plataforma está en su fase inicial. Todavía no se han integrado conjuntos
            de datos ni hay contenido político cargado.
          </p>
        </div>
      </section>
    </main>
  );
}
