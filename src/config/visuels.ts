/**
 * Visuels du site (générés avec Higgsfield, compressés en WebP et MP4, rangés dans public/visuels).
 * Ce sont des illustrations : aucune personne représentée n'est un client ni un témoignage.
 * Tant qu'un visuel vaut null, la page affiche sa version sans image.
 */
type Visuel = { src: string; alt: string; largeur: number; hauteur: number };

export const visuels: Record<"immeuble" | "gerante" | "proprietaire", Visuel | null> = {
  immeuble: {
    src: "/visuels/immeuble-gombe.webp",
    alt: "Un immeuble résidentiel de six étages, balcons, citerne sur le toit, bougainvilliers devant le portail.",
    largeur: 1000,
    hauteur: 1250,
  },
  gerante: {
    src: "/visuels/gerante.webp",
    alt: "Une gérante d'agence à son bureau consulte son téléphone, un registre ouvert devant elle.",
    largeur: 938,
    hauteur: 1250,
  },
  proprietaire: {
    src: "/visuels/bailleur-paris.webp",
    alt: "Un bailleur congolais installé à Paris lit son rapport sur son téléphone, assis près de la fenêtre.",
    largeur: 975,
    hauteur: 1300,
  },
};

/** Vidéo de la façade au crépuscule : les fenêtres s'allument une à une. */
export const videoFacade = {
  src: "/visuels/facade-soir.mp4",
  affiche: "/visuels/facade-soir.webp",
  alt: "Un immeuble de Kinshasa au crépuscule dont les fenêtres s'allument une à une.",
} as const;
