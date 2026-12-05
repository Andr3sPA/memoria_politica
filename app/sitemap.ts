import type { MetadataRoute } from "next";
import { getProductionOrigin } from "./production-origin";

const publicPages = [
  "/",
  "/asistencia",
  "/asistencia/sesiones",
  "/consulta",
  "/estado",
  "/fuentes",
  "/metodo",
  "/perfiles",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getProductionOrigin();
  return origin ? publicPages.map((path) => ({ url: new URL(path, origin).href })) : [];
}
