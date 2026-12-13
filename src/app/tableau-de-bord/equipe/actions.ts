"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerGerant, exigerUtilisateur } from "@/lib/auth";
import { estUuid, ErreursChamps, lireChoix, type EtatFormulaire } from "@/lib/validation";

const ROLES = ["agent", "gerant"] as const;

export async function inviter(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const refus = await exigerGerant();
  if (refus) return { erreur: refus };
  const e = new ErreursChamps();
  const role = lireChoix(form, "role", e, { libelle: "Rôle", valeurs: ROLES });
  if (!e.vide || !role) return e.etat();
  const { error } = await supabase.from("invitations").insert({ role });
  if (error) return { erreur: "Le lien d'invitation n'a pas été créé. Réessaie." };
  revalidatePath("/tableau-de-bord/equipe");
  return { succes: "Lien créé. Envoie-le sur WhatsApp à la personne à inviter." };
}

export async function annulerInvitation(id: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  const refus = await exigerGerant();
  if (refus) return { erreur: refus };
  if (!estUuid(id)) return { erreur: "Invitation introuvable." };
  const { error } = await supabase.from("invitations").delete().eq("id", id);
  if (error) return { erreur: "L'invitation n'a pas été annulée. Réessaie." };
  revalidatePath("/tableau-de-bord/equipe");
  return {};
}

export async function changerRole(id: string, role: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  const refus = await exigerGerant();
  if (refus) return { erreur: refus };
  if (!estUuid(id) || !(ROLES as readonly string[]).includes(role)) return { erreur: "Membre introuvable." };
  const { data, error } = await supabase.from("membres").update({ role }).eq("id", id).select("id");
  if (error || !data?.length) return { erreur: "Le rôle n'a pas été changé. Réessaie." };
  revalidatePath("/tableau-de-bord/equipe");
  return {};
}

export async function retirerMembre(id: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  const refus = await exigerGerant();
  if (refus) return { erreur: refus };
  if (!estUuid(id)) return { erreur: "Membre introuvable." };
  const { data, error } = await supabase.from("membres").delete().eq("id", id).select("id");
  if (error || !data?.length) return { erreur: "Le membre n'a pas été retiré. Réessaie." };
  revalidatePath("/tableau-de-bord/equipe");
  return {};
}

/** Un membre quitte l'équipe : il retrouve son propre espace, vide. */
export async function quitterEquipe(): Promise<{ erreur?: string }> {
  const { supabase, user } = await exigerUtilisateur();
  const { error } = await supabase.from("membres").delete().eq("membre_id", user.id);
  if (error) return { erreur: "Impossible de quitter l'équipe. Réessaie." };
  revalidatePath("/tableau-de-bord", "layout");
  redirect("/tableau-de-bord");
}
