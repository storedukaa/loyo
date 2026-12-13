/**
 * Visuels du site (générés avec Higgsfield, compressés en WebP, rangés dans public/visuels).
 * Tant qu'un visuel vaut null, la page affiche sa version sans image.
 */
export const visuels: Record<"immeuble" | "gerante" | "proprietaire", { src: string; alt: string } | null> = {
  immeuble: null,
  gerante: null,
  proprietaire: null,
};
