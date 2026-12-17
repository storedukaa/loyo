/** Dates de l'admin, à l'heure de Kinshasa, au format français. */
const FUSEAU = "Africa/Kinshasa";

const jourCourt = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, day: "numeric", month: "short", year: "numeric" });
const heure = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, hour: "2-digit", minute: "2-digit" });
const cleJour = new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" });

/** « 17 déc. 2026 » */
export function dateFr(iso: string | null | undefined): string {
  if (!iso) return "";
  return jourCourt.format(new Date(iso));
}

/** « 17 déc. 2026 à 20:34 » */
export function dateHeureFr(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${jourCourt.format(d)} à ${heure.format(d)}`;
}

/** « 2026-12-17 », jour à Kinshasa (pour regrouper par jour). */
export function jourKinshasa(d: Date | string): string {
  return cleJour.format(typeof d === "string" ? new Date(d) : d);
}

/** « il y a 2 h », « il y a 3 j », « à l'instant ». */
export function ilYa(iso: string | null | undefined, maintenant = Date.now()): string {
  if (!iso) return "Jamais";
  const s = Math.max(0, Math.round((maintenant - new Date(iso).getTime()) / 1000));
  if (s < 60) return "À l'instant";
  const min = Math.round(s / 60);
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Il y a ${h} h`;
  const j = Math.round(h / 24);
  if (j < 31) return `Il y a ${j} j`;
  const mois = Math.round(j / 30);
  if (mois < 12) return `Il y a ${mois} mois`;
  return `Il y a ${Math.round(mois / 12)} an${mois >= 24 ? "s" : ""}`;
}

/** « dans 3 j », « il y a 2 j » : distance d'une échéance. */
export function echeanceRelative(iso: string | null | undefined, maintenant = Date.now()): string {
  if (!iso) return "";
  const j = Math.round((new Date(iso).getTime() - maintenant) / 86_400_000);
  if (j === 0) return "aujourd'hui";
  return j > 0 ? `dans ${j} j` : `il y a ${-j} j`;
}

export const JOUR_MS = 86_400_000;
