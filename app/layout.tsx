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
        {children}
        <footer className="border-t border-slate-200 bg-white">
          <nav
            aria-label="Navegación principal"
            className="mx-auto flex w-full max-w-5xl flex-wrap gap-x-6 gap-y-3 px-6 py-6 text-sm sm:px-10"
          >
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/"
            >
              Inicio
            </Link>
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/fuentes"
            >
              Fuentes
            </Link>
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/metodo"
            >
              Metodología
            </Link>
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/consulta"
            >
              Consulta
            </Link>
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/perfiles"
            >
              Perfiles
            </Link>
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/asistencia"
            >
              Asistencia
            </Link>
            <Link
              className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              href="/estado"
            >
              Estado
            </Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
