import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fuentes oficiales | Memoria Política",
  description:
    "Fuentes primarias consultadas, sus condiciones de uso y el estado de verificación.",
};

const registraduriaUrl =
  "https://observatorio.registraduria.gov.co/views/electoral/historicos-resultados.php";

export default function SourcesPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-16 sm:px-10">
      <Link
        className="mb-10 w-fit font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
        href="/"
      >
        Volver al inicio
      </Link>
      <header className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
          Procedencia y límites
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Fuentes oficiales
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Esta página enlaza fuentes primarias verificadas. No presenta resultados ni
          reproduce archivos hasta revisar las condiciones aplicables a cada conjunto.
        </p>
      </header>

      <section
        aria-labelledby="registraduria-title"
        className="mt-10 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
          Fuente oficial identificada
        </p>
        <h2
          id="registraduria-title"
          className="mt-3 text-2xl font-semibold text-slate-950"
        >
          Registraduría Nacional del Estado Civil
        </h2>
        <p className="mt-4 leading-7 text-slate-700">
          El visor histórico oficial describe archivos descargables de resultados
          electorales, con formatos que incluyen ZIP y CSV según el proceso. La ficha
          pública fue consultada el 1 de diciembre de 2026.
        </p>
        <p className="mt-4 leading-7 text-slate-700">
          La página indica que su contenido está protegido por derechos de autor y exige
          citar autor, título, sitio, URL y fecha de acceso. No se encontró una licencia
          explícita que autorice en concreto la republicación de esos archivos, por lo
          que esta aplicación no descarga ni redistribuye los datos.
        </p>
        <p className="mt-4 leading-7 text-slate-700">
          Estado: fuente y descarga pública identificadas; reutilización de los archivos
          pendiente de revisión de términos. No hay cifras electorales importadas aquí.
        </p>
        <p className="mt-6">
          <a
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
            href={registraduriaUrl}
            target="_blank"
            rel="noreferrer"
          >
            Consultar el visor histórico en Registraduría
            <span className="sr-only"> (abre en una pestaña nueva)</span>
          </a>
        </p>
        <p className="mt-6 border-t border-slate-200 pt-5 text-sm leading-6 text-slate-600">
          Atribución de consulta: Registraduría Nacional del Estado Civil, “Visor
          histórico de resultados electorales”, Observatorio Electoral,{" "}
          <a className="underline" href={registraduriaUrl}>
            {registraduriaUrl}
          </a>
          , consultado el 1 de diciembre de 2026.
        </p>
      </section>
    </main>
  );
}
