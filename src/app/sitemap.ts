import type { MetadataRoute } from "next";
import { adresseSite } from "@/lib/adresse-site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = adresseSite();
  const pages: [string, number][] = [
    ["", 1],
    ["/tarifs", 0.8],
    ["/inscription", 0.7],
    ["/connexion", 0.4],
    ["/mentions-legales", 0.2],
    ["/confidentialite", 0.2],
    ["/conditions", 0.2],
  ];
  return pages.map(([chemin, priorite]) => ({ url: `${base}${chemin}`, priority: priorite }));
}
