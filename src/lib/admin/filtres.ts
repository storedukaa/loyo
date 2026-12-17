import type { Client } from "./donnees";
import { estEtat, type Etat } from "./etats";

/** Filtres de la liste des clients, lus depuis l'URL (page et export CSV partagent la même logique). */
export type Filtres = {
  q: string;
  etat: Etat | "";
  plan: "gratuit" | "pro" | "";
  tri: "inscription" | "connexion" | "nom" | "biens";
  page: number;
};

export const PAR_PAGE = 25;

type Brut = Record<string, string | string[] | undefined>;

function un(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

export function lireFiltres(sp: Brut | URLSearchParams): Filtres {
  const get = (k: string) => (sp instanceof URLSearchParams ? (sp.get(k) ?? "").trim() : un(sp[k]));
  const etat = get("etat");
  const plan = get("plan");
  const tri = get("tri");
  const page = Number.parseInt(get("page"), 10);
  return {
    q: get("q").slice(0, 100),
    etat: estEtat(etat) ? etat : "",
    plan: plan === "gratuit" || plan === "pro" ? plan : "",
    tri: tri === "connexion" || tri === "nom" || tri === "biens" ? tri : "inscription",
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  };
}

function normaliser(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function filtrerClients(clients: Client[], f: Filtres): Client[] {
  const q = normaliser(f.q);
  const chiffres = f.q.replace(/\D/g, "");
  const liste = clients.filter((c) => {
    if (f.etat && c.etat !== f.etat) return false;
    if (f.plan && c.plan !== f.plan) return false;
    if (!q) return true;
    if (normaliser(c.nomAgence).includes(q) || normaliser(c.email).includes(q)) return true;
    return chiffres.length >= 3 && (c.telephone ?? "").replace(/\D/g, "").includes(chiffres);
  });
  const cmp: Record<Filtres["tri"], (a: Client, b: Client) => number> = {
    inscription: (a, b) => b.inscritLe.localeCompare(a.inscritLe),
    connexion: (a, b) => (b.vuLe ?? "").localeCompare(a.vuLe ?? ""),
    nom: (a, b) => a.nomAgence.localeCompare(b.nomAgence, "fr"),
    biens: (a, b) => b.nbBiens - a.nbBiens,
  };
  return liste.sort(cmp[f.tri]);
}

/** Paramètres d'URL des filtres, sans les valeurs par défaut. */
export function versRecherche(f: Partial<Filtres>): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.etat) p.set("etat", f.etat);
  if (f.plan) p.set("plan", f.plan);
  if (f.tri && f.tri !== "inscription") p.set("tri", f.tri);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
