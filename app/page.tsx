import { canonicalMetadata } from "@/app/production-origin";
import Link from "next/link";
import { publishedAttendance } from "@/data/published-attendance.mjs";
import { publishedProfiles } from "@/data/published-profiles.mjs";

export const metadata = canonicalMetadata("/");

const attendanceCount = publishedAttendance.records.length;
const sessionCount = new Set(publishedAttendance.records.map(({ date }) => date)).size;
const formatCount = new Intl.NumberFormat("es-CO");

const tools = [
  {
    number: "01",
    eyebrow: "Búsqueda general",
    title: "Consultar registros",
    description:
      "Busca por palabras, tipo y fecha cuando haya registros aprobados. La consulta general no mezcla directorios distintos.",
    href: "/consulta",
    link: "Ir a la consulta",
    tone: "tool-card--blue",
  },
  {
    number: "02",
    eyebrow: "Directorio público",
    title: "Explorar perfiles",
    description:
      "Ubica representantes a la Cámara por nombre, partido o circunscripción. Revisa qué campos publica la fuente.",
    href: "/perfiles",
    link: `Buscar entre ${formatCount.format(publishedProfiles.records.length)} perfiles`,
    tone: "tool-card--green",
  },
  {
    number: "03",
    eyebrow: "Actividad legislativa",
    title: "Revisar asistencias",
    description:
      "Filtra registros de sesiones plenarias por persona, fecha, estado general, partido o circunscripción.",
    href: "/asistencia",
    link: `Consultar ${formatCount.format(attendanceCount)} registros`,
    tone: "tool-card--gold",
  },
];

const audiences = [
  {
    title: "Periodismo e investigación",
    description:
      "Contrasta registros, encuentra la fuente original y cita la fecha y los límites de cada conjunto.",
  },
  {
    title: "Estudiantes y docentes",
    description:
      "Explora información pública para trabajos de clase y análisis, con metodología y atribución a la vista.",
  },
  {
    title: "Ciudadanía y veeduría",
    description:
      "Consulta actividad legislativa y perfiles públicos para hacer seguimiento informado, sin confundir datos con conclusiones.",
  },
];

export default function Home() {
  return (
    <main id="contenido-principal" tabIndex={-1} className="site-main">
      <section aria-labelledby="home-title" className="home-hero">
        <div className="home-hero__copy">
          <p className="eyebrow eyebrow--light">Memoria pública · Colombia</p>
          <h1 id="home-title" className="home-hero__title">
            La política se entiende mejor cuando puedes seguir la fuente.
          </h1>
          <p className="home-hero__lede">
            Consulta información pública sobre actividad legislativa y
            representantes. Revisa de dónde viene, qué incluye y qué todavía no
            está verificado.
          </p>
          <div className="home-hero__actions">
            <Link href="/asistencia" className="button button--light">
              Explorar asistencia legislativa
            </Link>
            <Link href="/metodo" className="hero-text-link">
              Cómo trabajamos <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <aside aria-label="Alcance del proyecto" className="home-hero__note">
          <span className="home-hero__note-mark" aria-hidden="true">MP</span>
          <p className="home-hero__note-label">Un archivo para consultar</p>
          <p className="home-hero__note-copy">
            Proyecto de información pública. No es un canal oficial ni una
            recomendación electoral.
          </p>
          <Link href="/fuentes" className="home-hero__note-link">
            Conoce las fuentes y sus límites <span aria-hidden="true">↗</span>
          </Link>
        </aside>
      </section>

      <section aria-labelledby="audience-title" className="home-section home-audience">
        <div className="section-heading">
          <p className="eyebrow">¿Para quién es?</p>
          <h2 id="audience-title">Información útil para hacer mejores preguntas.</h2>
        </div>
        <div className="audience-grid">
          {audiences.map((audience, index) => (
            <article key={audience.title} className="audience-card">
              <span className="audience-card__index" aria-hidden="true">
                0{index + 1}
              </span>
              <h3>{audience.title}</h3>
              <p>{audience.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="tools-title" className="home-section home-tools">
        <div className="section-heading section-heading--row">
          <div>
            <p className="eyebrow">Explora el archivo</p>
            <h2 id="tools-title">Tres formas de empezar.</h2>
          </div>
          <p className="section-heading__aside">
            Cada herramienta tiene un alcance distinto y explica cómo se construyó
            la información que presenta.
          </p>
        </div>
        <div className="tool-grid">
          {tools.map((tool) => (
            <article key={tool.href} className={`tool-card ${tool.tone}`}>
              <p className="tool-card__eyebrow">
                <span aria-hidden="true">{tool.number}</span> {tool.eyebrow}
              </p>
              <h3>{tool.title}</h3>
              <p className="tool-card__description">{tool.description}</p>
              <Link href={tool.href} className="tool-card__link">
                {tool.link} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="published-title" className="home-proof">
        <div>
          <p className="eyebrow eyebrow--light">Datos publicados</p>
          <h2 id="published-title">Asistencia a sesiones plenarias</h2>
          <p className="home-proof__description">
            Registros minimizados de la Cámara de Representantes. Consulta por
            persona, fecha o estado general; la fuente original y la licencia están
            disponibles para revisión.
          </p>
        </div>
        <dl className="home-proof__facts">
          <div>
            <dt>Registros</dt>
            <dd>{formatCount.format(attendanceCount)}</dd>
          </div>
          <div>
            <dt>Fechas de sesión</dt>
            <dd>{formatCount.format(sessionCount)}</dd>
          </div>
          <div>
            <dt>Fuente</dt>
            <dd>Cámara de Representantes</dd>
          </div>
        </dl>
        <div className="home-proof__links">
          <Link href="/asistencia" className="button button--light">
            Consultar asistencias
          </Link>
          <Link href="/asistencia/sesiones" className="hero-text-link">
            Ver resumen por sesión <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className="home-proof__source">
          Fuente: Cámara de Representantes · Datos.gov.co ·{" "}
          <Link href={{ pathname: "/fuentes", query: { q: publishedAttendance.sourceId } }}>
            ficha {publishedAttendance.sourceId}
          </Link>
          {" "}· ficha consultada el{" "}
          <time dateTime={publishedAttendance.checkedAt.slice(0, 10)}>
            {publishedAttendance.checkedAt.slice(0, 10)}
          </time>
        </p>
      </section>

      <section aria-label="Transparencia del proyecto" className="home-method">
        <p>
          No publicamos información sin procedencia comprobable. La consulta general
          solo incluye registros aprobados; los perfiles y la asistencia tienen sus
          propios directorios.
        </p>
        <nav aria-label="Conocer el proyecto">
          <Link href="/metodo">Metodología</Link>
          <Link href="/fuentes">Directorio de fuentes</Link>
          <Link href="/estado">Estado del proyecto</Link>
        </nav>
      </section>
    </main>
  );
}
