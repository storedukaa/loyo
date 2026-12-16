import type { MetadataRoute } from "next";
import { adresseSite } from "@/lib/adresse-site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/tableau-de-bord", "/rapport/", "/auth/", "/quittance/", "/rejoindre/"] },
    sitemap: `${adresseSite()}/sitemap.xml`,
  };
}
