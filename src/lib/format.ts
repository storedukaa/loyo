const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 150000 → « 150 000 FCFA » (espaces insécables). */
export function formaterMontant(montant: number | null | undefined): string {
  const n = Math.round(montant ?? 0);
  return `${nombre.format(n).replace(/\s/g, " ")} FCFA`;
}

/** Nombre seul, sans devise. */
export function formaterNombre(n: number): string {
  return nombre.format(Math.round(n)).replace(/\s/g, " ");
}

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** Date ISO (aaaa-mm-jj) → objet { annee, mois } sans fuseau horaire. */
function decouper(iso: string) {
  const [a, m, j] = iso.slice(0, 10).split("-").map(Number);
  return { a, m, j };
}

/** « 2026-12-01 » → « décembre 2026 » */
export function formaterMois(iso: string): string {
  const { a, m } = decouper(iso);
  return `${MOIS[m - 1]} ${a}`;
}

const MOIS_COURTS = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

/** « 2026-12-05 » → « 5 déc. » ou « 5 déc. 2026 » */
export function formaterDate(iso: string, avecAnnee = false): string {
  const { a, m, j } = decouper(iso);
  return avecAnnee ? `${j} ${MOIS_COURTS[m - 1]} ${a}` : `${j} ${MOIS_COURTS[m - 1]}`;
}

/** Date du jour à Abidjan (UTC), au format ISO. */
export function aujourdhui(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Premier jour du mois courant, ISO. */
export function moisCourant(): string {
  return `${aujourdhui().slice(0, 7)}-01`;
}

/** Lit « 2026-12 » depuis l'URL ; renvoie le premier jour du mois, ou le mois courant. */
export function lireMois(valeur: string | string[] | undefined): string {
  const v = Array.isArray(valeur) ? valeur[0] : valeur;
  if (v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)) {
    const annee = Number(v.slice(0, 4));
    if (annee >= 2000 && annee <= 2100) return `${v}-01`;
  }
  return moisCourant();
}

/** Décale un mois ISO de n mois. */
export function decalerMois(iso: string, n: number): string {
  const { a, m } = decouper(iso);
  const total = a * 12 + (m - 1) + n;
  const na = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${na}-${String(nm).padStart(2, "0")}-01`;
}

/** « 2026-12-01 » → « 2026-12 » (pour l'URL). */
export function cleMois(iso: string): string {
  return iso.slice(0, 7);
}

/** « +2250700000001 » → « +225 07 00 00 00 01 » */
export function formaterTelephone(tel: string | null | undefined): string {
  if (!tel) return "";
  if (tel.startsWith("+225") && tel.length === 14) {
    const r = tel.slice(4);
    return `+225 ${r.replace(/(\d{2})(?=\d)/g, "$1 ")}`;
  }
  return tel;
}

export function prenom(nomComplet: string): string {
  return nomComplet.trim().split(/\s+/)[0] ?? nomComplet;
}

/** Prix d'abonnement : 49 → « 49 USD » (espace insécable). */
export function formaterPrix(usd: number): string {
  return usd === 0 ? "0\u00a0USD" : `${new Intl.NumberFormat("fr-FR").format(usd).replace(/\s/g, "\u202f")}\u00a0USD`;
}
