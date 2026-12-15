/**
 * Visuels du site (générés avec Higgsfield, compressés en WebP et MP4, rangés dans public/visuels).
 * Ce sont des illustrations : aucune personne représentée n'est un client ni un témoignage.
 */
type Image = { src: string; alt: string; largeur: number; hauteur: number };
type Clip = { src: string; affiche: string; afficheFin?: string; description: string };

export const visuels = {
  immeuble: {
    src: "/visuels/immeuble-gombe.webp",
    alt: "Un immeuble résidentiel de six étages, balcons fleuris, citerne sur le toit, bougainvilliers devant le portail.",
    largeur: 1000,
    hauteur: 1250,
  },
  crepuscule: {
    src: "/visuels/immeuble-crepuscule.webp",
    alt: "Un immeuble résidentiel de six étages au crépuscule, quelques fenêtres allumées, des manguiers et des bougainvilliers devant le portail.",
    largeur: 2000,
    hauteur: 1130,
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
} satisfies Record<string, Image>;

export const clips = {
  facade: {
    src: "/visuels/facade-verticale.mp4",
    affiche: "/visuels/facade-verticale.webp",
    afficheFin: "/visuels/facade-verticale-fin.webp",
    description: "Un immeuble au crépuscule dont les fenêtres s'allument une à une.",
  },
  billets: {
    src: "/visuels/billets.mp4",
    affiche: "/visuels/billets.webp",
    description: "Des mains comptent une liasse de billets de dollars sur un comptoir en bois.",
  },
  bailleur: {
    src: "/visuels/bailleur-cafe.mp4",
    affiche: "/visuels/bailleur-cafe.webp",
    description: "Un bailleur lit son téléphone près de sa fenêtre, puis boit son café, serein.",
  },
} satisfies Record<string, Clip>;
