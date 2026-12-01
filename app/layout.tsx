import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memoria Política",
  description: "Un proyecto colombiano para consultar memoria política con fuentes verificables.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
      </body>
    </html>
  );
}
