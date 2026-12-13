/** Validation côté serveur : chaque champ est relu et vérifié ici. */

export type EtatFormulaire = {
  erreur?: string;
  champs?: Record<string, string>;
  succes?: string;
};

export class ErreursChamps {
  champs: Record<string, string> = {};
  ajouter(nom: string, message: string) {
    if (!this.champs[nom]) this.champs[nom] = message;
  }
  get vide() {
    return Object.keys(this.champs).length === 0;
  }
  etat(): EtatFormulaire {
    return { erreur: "Corrige les champs en rouge.", champs: this.champs };
  }
}

function brut(form: FormData, nom: string): string {
  const v = form.get(nom);
  return typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "";
}

export function lireTexte(
  form: FormData,
  nom: string,
  e: ErreursChamps,
  o: { libelle: string; min?: number; max: number; requis?: boolean },
): string | null {
  const v = brut(form, nom);
  const min = o.min ?? 2;
  if (!v) {
    if (o.requis !== false) e.ajouter(nom, `${o.libelle} : obligatoire.`);
    return null;
  }
  if (v.length < min) e.ajouter(nom, `${o.libelle} : au moins ${min} caractères.`);
  if (v.length > o.max) e.ajouter(nom, `${o.libelle} : ${o.max} caractères au maximum.`);
  return v;
}

/**
 * Téléphone au format international (+243…).
 * Accepte « 081 234 5678 » (numéro congolais à 10 chiffres), « 00243… » ou « +243… ».
 */
export function normaliserTelephone(v: string): string | null {
  let t = v.replace(/[\s.\-()]/g, "");
  if (t.startsWith("00")) t = `+${t.slice(2)}`;
  if (/^0\d{9}$/.test(t)) t = `+243${t.slice(1)}`;
  return /^\+[1-9]\d{7,14}$/.test(t) ? t : null;
}

export function lireTelephone(
  form: FormData,
  nom: string,
  e: ErreursChamps,
  o: { requis: boolean },
): string | null {
  const v = brut(form, nom);
  if (!v) {
    if (o.requis) e.ajouter(nom, "Téléphone : obligatoire.");
    return null;
  }
  const t = normaliserTelephone(v);
  if (!t) e.ajouter(nom, "Téléphone : écris-le au format international, par exemple +243 812 345 678.");
  return t;
}

export function lireEmail(form: FormData, nom: string, e: ErreursChamps, o: { requis: boolean }): string | null {
  const v = brut(form, nom).toLowerCase();
  if (!v) {
    if (o.requis) e.ajouter(nom, "E-mail : obligatoire.");
    return null;
  }
  if (v.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) e.ajouter(nom, "E-mail : adresse invalide.");
  return v;
}

/** Montant entier (USD ou CDF), sans centimes. Accepte « 150 000 ». */
export function lireMontant(form: FormData, nom: string, e: ErreursChamps, libelle: string): number | null {
  const v = brut(form, nom).replace(/[\s  .]/g, "").replace(/fcfa$/i, "");
  if (!v) {
    e.ajouter(nom, `${libelle} : obligatoire.`);
    return null;
  }
  if (!/^\d+$/.test(v)) {
    e.ajouter(nom, `${libelle} : un nombre entier, sans centimes.`);
    return null;
  }
  const n = Number(v);
  if (n <= 0) e.ajouter(nom, `${libelle} : doit être supérieur à 0.`);
  if (n > 100_000_000) e.ajouter(nom, `${libelle} : montant trop élevé.`);
  return n;
}

export function lireEntier(
  form: FormData,
  nom: string,
  e: ErreursChamps,
  o: { libelle: string; min: number; max: number },
): number | null {
  const v = brut(form, nom);
  if (!/^\d+$/.test(v)) {
    e.ajouter(nom, `${o.libelle} : obligatoire.`);
    return null;
  }
  const n = Number(v);
  if (n < o.min || n > o.max) e.ajouter(nom, `${o.libelle} : entre ${o.min} et ${o.max}.`);
  return n;
}

export function lireDate(
  form: FormData,
  nom: string,
  e: ErreursChamps,
  o: { libelle: string; requis?: boolean },
): string | null {
  const v = brut(form, nom);
  if (!v) {
    if (o.requis !== false) e.ajouter(nom, `${o.libelle} : obligatoire.`);
    return null;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) {
    e.ajouter(nom, `${o.libelle} : date invalide.`);
    return null;
  }
  const annee = Number(v.slice(0, 4));
  if (annee < 2000 || annee > 2100) e.ajouter(nom, `${o.libelle} : date invalide.`);
  return v;
}

export function lireChoix<T extends string>(
  form: FormData,
  nom: string,
  e: ErreursChamps,
  o: { libelle: string; valeurs: readonly T[] },
): T | null {
  const v = brut(form, nom);
  if (!(o.valeurs as readonly string[]).includes(v)) {
    e.ajouter(nom, `${o.libelle} : choisis une valeur dans la liste.`);
    return null;
  }
  return v as T;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function estUuid(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

export function lireId(form: FormData, nom: string): string | null {
  const v = form.get(nom);
  return estUuid(v) ? v : null;
}

/** Traduit les erreurs Postgres courantes en messages utiles. */
export function messageErreurBase(code: string | undefined, defaut: string): string {
  switch (code) {
    case "23505":
      return "Cet élément existe déjà.";
    case "23503":
      return "Impossible : cet élément est encore utilisé ailleurs.";
    case "23514":
      return "Une valeur n'est pas acceptée. Vérifie les champs.";
    case "42501":
      return "Action non autorisée.";
    default:
      return defaut;
  }
}

/** Page où revenir après connexion : seules les invitations d'équipe sont acceptées. */
export function lireSuite(v: unknown): string | null {
  return typeof v === "string" && /^\/rejoindre\/[0-9a-f]{32,128}$/i.test(v) ? v : null;
}
