import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { publishedData } from "@/data/published-records.mjs";
import { findPoliticalRecordById } from "@/scripts/political-record-query.mjs";

export const metadata: Metadata = {
  title: "Detalle de registro",
  description:
    "Vista individual de un registro político aprobado con procedencia visible.",
};

export default function RecordDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p role="status" className="mx-auto mt-16 max-w-3xl px-6 text-sm text-slate-700">
          Cargando detalle del registro…
        </p>
      }
    >
      <RecordDetail params={params} />
    </Suspense>
  );
}

async function RecordDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let record;
  try {
    record = findPoliticalRecordById(
      publishedData.records,
      publishedData.manifests,
      id,
    );
  } catch {
    notFound();
  }
  if (!record) {
    notFound();
  }

  const manifest = publishedData.manifests.find(
    (entry) => entry.id === record.source.manifestId,
  );
  if (!manifest) {
    notFound();
  }

  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-16 sm:px-10"
    >
      <nav aria-label="Navegación de regreso" className="mb-8 flex flex-wrap gap-6">
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href="/consulta"
        >
          Volver a la consulta
        </Link>
        <Link
          className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href="/fuentes"
        >
          Revisar fuentes
        </Link>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          {record.type} · {record.date}
        </p>
        <h1 className="mt-3 text-balance text-3xl font-bold text-slate-950 sm:text-4xl">
          {record.title}
        </h1>
        <dl className="mt-8 grid gap-6 border-t border-slate-200 pt-6">
          <div>
            <dt className="font-semibold text-slate-950">Fuente</dt>
            <dd className="mt-1 leading-7 text-slate-700">
              {manifest.source.publisher}, “{manifest.source.title}”
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-950">Fecha</dt>
            <dd className="mt-1 text-slate-700">{record.date}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-950">Identificador de origen</dt>
            <dd className="mt-1 break-words text-slate-700">
              {record.source.recordId}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-950">Consulta verificada</dt>
            <dd className="mt-1 text-slate-700">{record.source.checkedAt}</dd>
          </div>
        </dl>
        <a
          className="mt-8 inline-block font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4"
          href={record.source.url}
          target="_blank"
          rel="noreferrer"
        >
          Consultar registro original
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
      </article>
    </main>
  );
}
