import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Memoria Política",
    template: "%s | Memoria Política",
  },
  description: "Un proyecto colombiano para consultar memoria política con fuentes verificables.",
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Memoria Política",
    title: "Memoria Política",
    description: "Un proyecto colombiano para consultar memoria política con fuentes verificables.",
  },
  twitter: {
    card: "summary",
    title: "Memoria Política",
    description: "Un proyecto colombiano para consultar memoria política con fuentes verificables.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-700"
        >
          Saltar al contenido principal
        </a>
        <header className="site-header">
          <div className="site-header__inner">
            <Link href="/" className="site-brand" aria-label="Memoria Política, inicio">
              <span className="site-brand__mark" aria-hidden="true">MP</span>
              <span className="site-brand__name">
                Memoria <strong>Política</strong>
                <span className="site-brand__caption">Archivo público · Colombia</span>
              </span>
            </Link>
            <nav aria-label="Navegación principal" className="site-nav">
              <Link href="/consulta" prefetch={false}>Consulta</Link>
              <Link href="/perfiles" prefetch={false}>Perfiles</Link>
              <Link href="/asistencia" prefetch={false}>Asistencia</Link>
              <Link href="/fuentes" prefetch={false}>Fuentes</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="site-footer__inner">
            <div className="site-footer__identity">
              <Link className="site-footer__brand" href="/">Memoria Política</Link>
              <p>Información pública para consultar, contrastar y comprender.</p>
              <p>Un proyecto documental; no es un canal oficial.</p>
            </div>
            <nav aria-label="Más información" className="site-footer__nav">
            <Link
              href="/fuentes"
            >
              Fuentes
            </Link>
            <Link
              href="/metodo"
            >
              Metodología
            </Link>
            <Link
              href="/estado"
            >
              Estado del proyecto
            </Link>
          </nav>
          <nav aria-label="Herramientas" className="site-footer__nav">
            <Link
              href="/consulta"
            >
              Consulta
            </Link>
            <Link
              href="/perfiles"
            >
              Perfiles
            </Link>
            <Link
              href="/asistencia"
            >
              Asistencia
            </Link>
          </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
