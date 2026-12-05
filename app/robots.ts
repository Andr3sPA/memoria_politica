import type { MetadataRoute } from "next";
import { getProductionOrigin } from "./production-origin";

export default function robots(): MetadataRoute.Robots {
  const origin = getProductionOrigin();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: origin ? `${origin}/sitemap.xml` : undefined,
  };
}
