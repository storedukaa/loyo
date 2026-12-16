import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.nom}, ${site.slogan.toLowerCase()}`,
    short_name: site.nom,
    description: site.description,
    lang: "fr",
    start_url: "/tableau-de-bord",
    display: "standalone",
    background_color: "#f7f7f4",
    theme_color: "#f7f7f4",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
