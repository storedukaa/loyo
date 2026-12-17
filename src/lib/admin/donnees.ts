import "server-only";
import { cache } from "react";
import { exigerAdmin } from "./garde";
import { estEtat, type Etat } from "./etats";

/**
 * Lectures de l'espace admin. Chacune passe d'abord par exigerAdmin() (404 sinon),
 * puis par une fonction admin_* de la base qui revérifie est_admin().
 */

export type Client = {
  id: string;
  email: string;
  telephone: string | null;
  nomAgence: string;
  ville: string | null;
  inscritLe: string;
  emailConfirme: boolean;
  derniereConnexion: string | null;
  derniereActivite: string | null;
  /** La plus récente des deux : dernière connexion ou dernière page vue. */
  vuLe: string | null;
  plan: string;
  etat: Etat;
  essaiFin: string | null;
  finPeriode: string | null;
  motifSuspension: string | null;
  membreDe: string | null;
  nbBiens: number;
};

function plusRecent(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

export class ErreurLecture extends Error {}

export const lireClients = cache(async (): Promise<Client[]> => {
  const { supabase } = await exigerAdmin();
  const { data, error } = await supabase.rpc("admin_utilisateurs", {});
  if (error) throw new ErreurLecture("La liste des clients n'a pas pu être lue.");
  return (data ?? []).map((r) => ({
    id: r.id,
    email: r.email,
    telephone: r.telephone,
    nomAgence: r.nom_agence ?? "Sans nom",
    ville: r.ville,
    inscritLe: r.inscrit_le,
    emailConfirme: r.email_confirme,
    derniereConnexion: r.derniere_connexion,
    derniereActivite: r.derniere_activite,
    vuLe: plusRecent(r.derniere_connexion, r.derniere_activite),
    plan: r.plan,
    etat: estEtat(r.etat) ? r.etat : "inactif",
    essaiFin: r.essai_fin,
    finPeriode: r.fin_periode,
    motifSuspension: r.motif_suspension,
    membreDe: r.membre_de,
    nbBiens: Number(r.nb_biens ?? 0),
  }));
});

export async function lireClient(id: string): Promise<Client | null> {
  const clients = await lireClients();
  return clients.find((c) => c.id === id) ?? null;
}

export type Usage = {
  biens: number;
  bauxActifs: number;
  locataires: number;
  proprietaires: number;
  encaissements: number;
  dernierEncaissement: string | null;
  membres: number;
};

export async function lireUsage(id: string): Promise<Usage> {
  const { supabase } = await exigerAdmin();
  const { data, error } = await supabase.rpc("admin_usage", { p_id: id });
  if (error) throw new ErreurLecture("Les chiffres d'usage n'ont pas pu être lus.");
  const r = data?.[0];
  return {
    biens: Number(r?.biens ?? 0),
    bauxActifs: Number(r?.baux_actifs ?? 0),
    locataires: Number(r?.locataires ?? 0),
    proprietaires: Number(r?.proprietaires ?? 0),
    encaissements: Number(r?.encaissements ?? 0),
    dernierEncaissement: r?.dernier_encaissement ?? null,
    membres: Number(r?.membres ?? 0),
  };
}

export type Paiement = {
  id: string;
  userId: string;
  email: string | null;
  nomAgence: string | null;
  montant: number;
  devise: string;
  fournisseur: string;
  reference: string;
  statut: string;
  jours: number;
  recuLe: string;
};

export const lirePaiements = cache(async (clientId?: string): Promise<Paiement[]> => {
  const { supabase } = await exigerAdmin();
  const { data, error } = await supabase.rpc("admin_paiements", clientId ? { p_id: clientId } : {});
  if (error) throw new ErreurLecture("Les paiements n'ont pas pu être lus.");
  return (data ?? []).map((r) => ({
    id: r.id,
    userId: r.user_id,
    email: r.email,
    nomAgence: r.nom_agence,
    montant: Number(r.montant),
    devise: r.devise,
    fournisseur: r.fournisseur,
    reference: r.reference,
    statut: r.statut,
    jours: r.jours,
    recuLe: r.recu_le,
  }));
});

export type LigneJournal = {
  id: number;
  adminEmail: string | null;
  action: string;
  cible: string | null;
  cibleEmail: string | null;
  cibleAgence: string | null;
  details: Record<string, unknown>;
  creeLe: string;
};

export const lireJournal = cache(async (cible?: string, limite = 500): Promise<LigneJournal[]> => {
  const { supabase } = await exigerAdmin();
  const { data, error } = await supabase.rpc("admin_journal", cible ? { p_cible: cible, p_limite: limite } : { p_limite: limite });
  if (error) throw new ErreurLecture("Le journal n'a pas pu être lu.");
  return (data ?? []).map((r) => ({
    id: r.id,
    adminEmail: r.admin_email,
    action: r.action,
    cible: r.cible,
    cibleEmail: r.cible_email,
    cibleAgence: r.cible_agence,
    details: r.details && typeof r.details === "object" && !Array.isArray(r.details) ? (r.details as Record<string, unknown>) : {},
    creeLe: r.created_at,
  }));
});
