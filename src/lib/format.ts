const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

export const DEVISES = { USD: "USD", CDF: "CDF", XOF: "FCFA" } as const;
export type Devise = keyof typeof DEVISES;

export function estDevise(v: unknown): v is Devise {
  return typeof v === "string" && v in DEVISES;
}

/** 450 → « 450 USD », 1250000 + CDF → « 1 250 000 CDF » (espaces insécables). */
export function formaterMontant(montant: number | null | undefined, devise: string | null = "USD"): string {
  const n = Math.round(montant ?? 0);
  const code = estDevise(devise) ? DEVISES[devise] : "USD";
  return `${nombre.format(n).replace(/\s/g, "\u202f")}\u00a0${code}`;
}

/** Additionne des montants devise par devise (on ne mélange jamais USD et CDF). */
export function totauxParDevise<T>(lignes: T[], devise: (l: T) => string | null, montant: (l: T) => number): Map<string, number> {
  const m = new Map<string, number>();
  for (const l of lignes) {
    const d = devise(l) ?? "USD";
    m.set(d, (m.get(d) ?? 0) + montant(l));
  }
  return m;
}

/** « 1 200 USD + 450 000 CDF », ou « 0 USD » si vide. */
export function formaterTotaux(totaux: Map<string, number>): string {
  const parties = [...totaux.entries()].filter(([, v]) => v !== 0).map(([d, v]) => formaterMontant(v, d));
  return parties.length ? parties.join(" + ") : formaterMontant(0, [...totaux.keys()][0] ?? "USD");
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

/** Date du jour (UTC, proche de l'heure de Kinshasa), au format ISO. */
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

/** « +243812345678 » → « +243 812 345 678 », « +2250700000001 » → « +225 07 00 00 00 01 » */
export function formaterTelephone(tel: string | null | undefined): string {
  if (!tel) return "";
  if (tel.startsWith("+243") && tel.length === 13) {
    const r = tel.slice(4);
    return `+243 ${r.slice(0, 3)} ${r.slice(3, 6)} ${r.slice(6)}`;
  }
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
