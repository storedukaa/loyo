"use server";

import { revalidatePath } from "next/cache";
import { verifierAdmin } from "@/lib/admin/garde";
import type { EtatFormulaire } from "@/lib/validation";

/**
 * Actions de l'espace admin. Chacune :
 * 1. revérifie est_admin() côté serveur (une Server Action peut être appelée sans passer par la page) ;
 * 2. relit et valide chaque champ ;
 * 3. appelle une fonction admin_* de la base, qui revérifie est_admin() et écrit dans journal_admin.
 */

const REFUS: EtatFormulaire = { erreur: "Action refusée : ce compte n'est pas administrateur." };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function champ(form: FormData, nom: string): string {
  const v = form.get(nom);
  return typeof v === "string" ? v.trim() : "";
}

function lireId(form: FormData, nom = "client"): string | null {
  const v = champ(form, nom);
  return UUID.test(v) ? v.toLowerCase() : null;
}

function messageBase(code: string | undefined, message: string | undefined, defaut: string): string {
  if (code === "42501") return REFUS.erreur!;
  if (code === "23505") return "Cette référence de paiement a déjà été enregistrée. Vérifie-la : chaque paiement a sa propre référence.";
  if (code === "P0002") return "Ce compte ou ce paiement n'existe plus.";
  if (message?.includes("auto_suspension")) return "Tu ne peux pas suspendre ton propre compte.";
  if (message?.includes("deja_traite")) return "Ce paiement a déjà été traité.";
  return defaut;
}

function rafraichir(clientId?: string) {
  revalidatePath("/admin", "layout");
  if (clientId) revalidatePath(`/admin/utilisateurs/${clientId}`);
}

export async function activer30Jours(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const admin = await verifierAdmin();
  if (!admin) return REFUS;
  const id = lireId(form);
  if (!id) return { erreur: "Client introuvable." };
  const reference = champ(form, "reference").replace(/\s+/g, " ");
  if (reference.length < 2) return { erreur: "Référence : obligatoire.", champs: { reference: "Écris la référence du paiement (au moins 2 caractères)." } };
  if (reference.length > 80) return { erreur: "Référence : 80 caractères au maximum.", champs: { reference: "80 caractères au maximum." } };
  const montant = Number(champ(form, "montant").replace(",", ".") || "49");
  if (!Number.isFinite(montant) || montant <= 0 || montant > 100000)
    return { erreur: "Montant invalide.", champs: { montant: "Un montant entre 1 et 100 000 USD." } };

  const { error } = await admin.supabase.rpc("admin_activer", {
    p_id: id,
    p_reference: reference,
    p_montant: Math.round(montant * 100) / 100,
    p_devise: "USD",
  });
  if (error) return { erreur: messageBase(error.code, error.message, "L'activation n'a pas été enregistrée. Réessaie.") };
  rafraichir(id);
  return { succes: `Plan Agence activé pour 30 jours. Paiement ${reference} enregistré.` };
}

export async function prolonger30Jours(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const admin = await verifierAdmin();
  if (!admin) return REFUS;
  const id = lireId(form);
  if (!id) return { erreur: "Client introuvable." };
  const { error } = await admin.supabase.rpc("admin_prolonger", { p_id: id });
  if (error) return { erreur: messageBase(error.code, error.message, "La prolongation n'a pas été enregistrée. Réessaie.") };
  rafraichir(id);
  return { succes: "Abonnement prolongé de 30 jours." };
}

export async function changerPlan(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const admin = await verifierAdmin();
  if (!admin) return REFUS;
  const id = lireId(form);
  if (!id) return { erreur: "Client introuvable." };
  const plan = champ(form, "plan");
  if (plan !== "gratuit" && plan !== "pro") return { erreur: "Choisis un plan.", champs: { plan: "Choisis Découverte ou Agence." } };
  const { error } = await admin.supabase.rpc("admin_changer_plan", { p_id: id, p_plan: plan });
  if (error) return { erreur: messageBase(error.code, error.message, "Le plan n'a pas été changé. Réessaie.") };
  rafraichir(id);
  return { succes: plan === "pro" ? "Plan Agence appliqué." : "Plan Découverte appliqué." };
}

export async function suspendre(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const admin = await verifierAdmin();
  if (!admin) return REFUS;
  const id = lireId(form);
  if (!id) return { erreur: "Client introuvable." };
  const motif = champ(form, "motif").replace(/\s+/g, " ");
  if (motif.length > 300) return { erreur: "Motif : 300 caractères au maximum.", champs: { motif: "300 caractères au maximum." } };
  const { error } = await admin.supabase.rpc("admin_suspendre", { p_id: id, p_motif: motif || undefined });
  if (error) return { erreur: messageBase(error.code, error.message, "La suspension n'a pas été enregistrée. Réessaie.") };
  rafraichir(id);
  return { succes: "Abonnement suspendu. L'agence repasse en Découverte." };
}

export async function traiterPaiement(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const admin = await verifierAdmin();
  if (!admin) return REFUS;
  const id = lireId(form, "paiement");
  if (!id) return { erreur: "Paiement introuvable." };
  const decision = champ(form, "decision");
  if (decision !== "valider" && decision !== "rejeter") return { erreur: "Choisis valider ou rejeter." };
  const { error } = await admin.supabase.rpc("admin_traiter_paiement", { p_paiement: id, p_valider: decision === "valider" });
  if (error) return { erreur: messageBase(error.code, error.message, "Le paiement n'a pas été traité. Réessaie.") };
  rafraichir(lireId(form) ?? undefined);
  return { succes: decision === "valider" ? "Paiement validé : 30 jours ajoutés." : "Paiement rejeté." };
}
