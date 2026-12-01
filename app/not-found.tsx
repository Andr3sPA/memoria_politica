import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada | Memoria Política",
  description: "La ruta solicitada no existe en Memoria Política.",
};

export default function NotFound() {
  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-start justify-center px-6 py-16 sm:px-10"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
        Error 404
      </p>
      <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
        Página no encontrada
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
        La dirección solicitada no corresponde a una página publicada. Puedes volver
        al inicio o consultar las fuentes documentadas.
      </p>
      <nav aria-label="Opciones de navegación" className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
          href="/"
        >
          Volver al inicio
        </Link>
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
