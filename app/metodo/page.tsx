import { canonicalMetadata } from "@/app/production-origin";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  ...canonicalMetadata("/metodo"),
  title: "Metodología",
  description:
    "Criterios de procedencia, revisión y publicación de información política.",
};

export default function MethodologyPage() {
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
          Criterios públicos
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Metodología
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-700">
          Memoria Política separa la consulta de fuentes de la publicación de datos.
          La página explica el proceso; no aprueba ni importa conjuntos por sí sola.
        </p>
      </header>

      <div className="mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
        <section
          aria-labelledby="source-title"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            1. Identificar
          </p>
          <h2 id="source-title" className="mt-3 text-xl font-semibold text-slate-950">
            Fuente primaria y procedencia
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            Cada conjunto debe indicar entidad responsable, URL exacta, fecha,
            formato observado y método reproducible de consulta. Un enlace no
            demuestra por sí solo que los datos sean seguros o completos.
          </p>
        </section>

        <section
          aria-labelledby="rights-title"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            2. Revisar
          </p>
          <h2 id="rights-title" className="mt-3 text-xl font-semibold text-slate-950">
            Derechos, calidad y privacidad
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            Se revisan licencia o términos, valores fuera de rango, esquema,
            cobertura y posibles datos personales. Las cifras o direcciones con
            dudas permanecen fuera de la interfaz pública.
          </p>
        </section>

        <section
          aria-labelledby="validation-title"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            3. Registrar
          </p>
          <h2 id="validation-title" className="mt-3 text-xl font-semibold text-slate-950">
            Manifiesto y trazabilidad
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            El manifiesto conserva fuente, derechos, controles, fechas y estado
            de ingestión. El validador rechaza estados internos inconsistentes,
            pero no sustituye la revisión humana ni aprueba datos automáticamente.
          </p>
        </section>

        <section
          aria-labelledby="publication-title"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            4. Publicar
          </p>
          <h2 id="publication-title" className="mt-3 text-xl font-semibold text-slate-950">
            Evidencia visible y neutral
          </h2>
          <p className="mt-3 leading-7 text-slate-700">
            Solo puede mostrarse información aprobada para calidad y privacidad,
            con atribución y fecha. No se publica una cifra, coordenada o
            afirmación política sin evidencia verificable y revisión humana.
          </p>
        </section>
      </div>

      <section aria-labelledby="profile-method-title" className="mt-10 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 id="profile-method-title" className="text-xl font-semibold text-slate-950">
          Cómo leer los perfiles de representantes
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          El directorio conserva únicamente nombres, partido o movimiento y
          circunscripción del conjunto oficial de la Cámara para 2026–2027. Se
          eliminaron copias exactamente iguales; no se consultaron ni publicaron
          valores de contacto. La comisión quedó excluida porque su etiqueta no
          permite confirmar el campo sin riesgo de incluir datos de oficina.
        </p>
        <p className="mt-3 leading-7 text-slate-700">
          Un valor publicado del campo de partido o movimiento contiene una referencia
          legal y se muestra tal como aparece en la fuente, sin interpretación. Estaba
          repetido en las filas de origen que se deduplicaron. La ficha de perfiles
          explica la atribución, licencia, fecha de consulta y adaptación.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 font-semibold text-blue-700">
          <Link className="underline underline-offset-4" href="/perfiles">Consultar perfiles</Link>
          <Link className="underline underline-offset-4" href="/fuentes">Consultar las fuentes documentadas</Link>
        </div>
      </section>

      <section aria-labelledby="attendance-method-title" className="mt-10 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 id="attendance-method-title" className="text-xl font-semibold text-slate-950">
          Cómo leer los registros de asistencia
        </h2>
        <p className="mt-3 leading-7 text-slate-700">
          La publicación conserva el nombre público, el partido, la circunscripción,
          la fecha y un estado general. Los estados se derivan del texto de la fuente
          y se publican sin el detalle de las excusas ni las resoluciones.
        </p>
        <p className="mt-3 leading-7 text-slate-700">
          «No reportado» indica que el valor original está vacío o que el normalizador
          no pudo clasificarlo. Los conteos cubren las fechas y los registros del
          conjunto publicado.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 font-semibold text-blue-700">
          <Link className="underline underline-offset-4" href="/asistencia">Consultar asistencia</Link>
          <Link className="underline underline-offset-4" href="/fuentes">Consultar las fuentes documentadas</Link>
        </div>
      </section>
    </main>
  );
}
