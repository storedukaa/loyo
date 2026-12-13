/** Lecture d'un tableau collé depuis Excel (tabulations) ou d'un fichier CSV (virgules ou points-virgules). */

export const COLONNES = {
  bien: { libelle: "Bien", requis: true, alias: ["bien", "nom du bien", "logement", "nom"] },
  quartier: { libelle: "Quartier", requis: true, alias: ["quartier", "commune"] },
  ville: { libelle: "Ville", requis: false, alias: ["ville"] },
  type: { libelle: "Type", requis: false, alias: ["type", "type de bien"] },
  bailleur: { libelle: "Bailleur", requis: true, alias: ["bailleur", "proprietaire", "propriétaire"] },
  telephone_bailleur: { libelle: "Téléphone du bailleur", requis: false, alias: ["telephone bailleur", "tel bailleur", "téléphone du bailleur", "telephone du bailleur"] },
  pays_bailleur: { libelle: "Pays du bailleur", requis: false, alias: ["pays bailleur", "pays du bailleur", "pays"] },
  locataire: { libelle: "Locataire", requis: false, alias: ["locataire", "occupant"] },
  telephone_locataire: { libelle: "Téléphone du locataire", requis: false, alias: ["telephone locataire", "tel locataire", "téléphone du locataire", "telephone du locataire", "telephone", "téléphone"] },
  loyer: { libelle: "Loyer", requis: false, alias: ["loyer", "loyer mensuel", "montant"] },
  devise: { libelle: "Devise", requis: false, alias: ["devise", "monnaie"] },
  jour: { libelle: "Jour d'échéance", requis: false, alias: ["jour", "echeance", "échéance", "jour d'echeance", "jour d'échéance"] },
  debut: { libelle: "Début du bail", requis: false, alias: ["debut", "début", "debut du bail", "début du bail", "entree", "entrée"] },
  garantie: { libelle: "Garantie", requis: false, alias: ["garantie", "caution", "garantie locative"] },
} as const;

export type Colonne = keyof typeof COLONNES;
export type LigneImport = Partial<Record<Colonne, string>>;

export const MAX_LIGNES = 300;

function normaliser(v: string): string {
  return v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[_\-.:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function trouverColonne(entete: string): Colonne | null {
  const n = normaliser(entete);
  for (const [cle, def] of Object.entries(COLONNES) as [Colonne, (typeof COLONNES)[Colonne]][]) {
    if (normaliser(cle) === n || def.alias.some((a) => normaliser(a) === n)) return cle;
  }
  return null;
}

/** Découpe une ligne CSV en respectant les guillemets. */
function decouper(ligne: string, sep: string): string[] {
  const cellules: string[] = [];
  let cur = "";
  let guillemets = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (c === '"') {
      if (guillemets && ligne[i + 1] === '"') {
        cur += '"';
        i++;
      } else guillemets = !guillemets;
    } else if (c === sep && !guillemets) {
      cellules.push(cur);
      cur = "";
    } else cur += c;
  }
  cellules.push(cur);
  return cellules.map((x) => x.trim());
}

export type ResultatLecture = {
  lignes: LigneImport[];
  colonnesTrouvees: Colonne[];
  colonnesIgnorees: string[];
  manquantes: Colonne[];
};

export function lireTableau(texte: string): ResultatLecture {
  const brutes = texte
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "");
  if (brutes.length === 0) return { lignes: [], colonnesTrouvees: [], colonnesIgnorees: [], manquantes: [] };
  const premiere = brutes[0];
  const sep = premiere.includes("\t") ? "\t" : (premiere.match(/;/g)?.length ?? 0) >= (premiere.match(/,/g)?.length ?? 0) ? ";" : ",";
  const entetes = decouper(premiere, sep);
  const carte = entetes.map(trouverColonne);
  const colonnesTrouvees = carte.filter((c): c is Colonne => c !== null);
  const colonnesIgnorees = entetes.filter((_, i) => carte[i] === null && entetes[i] !== "");
  const manquantes = (Object.keys(COLONNES) as Colonne[]).filter((c) => COLONNES[c].requis && !colonnesTrouvees.includes(c));
  const lignes = brutes.slice(1, MAX_LIGNES + 1).map((l) => {
    const cellules = decouper(l, sep);
    const ligne: LigneImport = {};
    carte.forEach((col, i) => {
      if (col && cellules[i]) ligne[col] = cellules[i];
    });
    return ligne;
  });
  return { lignes: lignes.filter((l) => Object.keys(l).length > 0), colonnesTrouvees, colonnesIgnorees, manquantes };
}

/** « 05/01/2026 », « 2026-01-05 » ou « 5-1-2026 » → « 2026-01-05 ». */
export function lireDateLibre(v: string | undefined): string | null {
  if (!v) return null;
  const t = v.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return null;
}

/** « 1 250 000 », « 450 $ », « 450 USD » → 1250000 ou 450. */
export function lireNombreLibre(v: string | undefined): number | null {
  if (!v) return null;
  const t = v.replace(/[\s  .]/g, "").replace(/(usd|cdf|fc|\$)$/i, "").replace(/,\d{1,2}$/, "");
  return /^\d+$/.test(t) ? Number(t) : null;
}

/** Devise déduite de la colonne devise, ou du montant (« 450 $ », « 850 000 FC »). */
export function lireDeviseLibre(devise: string | undefined, loyer: string | undefined): "USD" | "CDF" {
  const d = normaliser(`${devise ?? ""} ${loyer ?? ""}`);
  if (/\b(cdf|fc|franc)/.test(d)) return "CDF";
  return "USD";
}

const TYPES_ALIAS: Record<string, "appartement" | "studio" | "villa" | "magasin" | "bureau"> = {
  appartement: "appartement",
  appart: "appartement",
  appt: "appartement",
  studio: "studio",
  chambre: "studio",
  villa: "villa",
  maison: "villa",
  parcelle: "villa",
  magasin: "magasin",
  boutique: "magasin",
  depot: "magasin",
  entrepot: "magasin",
  bureau: "bureau",
  bureaux: "bureau",
};

export function lireTypeLibre(v: string | undefined): "appartement" | "studio" | "villa" | "magasin" | "bureau" {
  const n = normaliser(v ?? "");
  return TYPES_ALIAS[n] ?? TYPES_ALIAS[n.split(" ")[0]] ?? "appartement";
}

export const MODELE_CSV = [
  "Bien;Quartier;Ville;Type;Bailleur;Téléphone du bailleur;Pays du bailleur;Locataire;Téléphone du locataire;Loyer;Devise;Jour;Début du bail;Garantie",
  "Résidence du Fleuve, appt 3B;Gombe;Kinshasa;appartement;Jean-Pierre Mukendi;+32 470 12 34 56;Belgique;Héritier Kalala;081 234 5678;650;USD;5;01/09/2025;1950",
  "Studio Bandal;Bandalungwa;Kinshasa;studio;Patrick Ilunga;0998 765 432;RDC;;;;;;;",
].join("\n");
