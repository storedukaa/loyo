import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { creerClientServeur } from "@/lib/supabase/server";

/** Exige un utilisateur connecté. Redirige vers /connexion sinon. */
export const exigerUtilisateur = cache(async () => {
  const supabase = await creerClientServeur();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/connexion");
  return { supabase, user: data.user };
});

/**
 * Profil de l'agence du compte connecté (la sienne, ou celle de l'équipe qu'il a rejointe)
 * et son rôle : gérant (titulaire ou membre gérant) ou agent.
 */
export const lireProfil = cache(async () => {
  const { supabase, user } = await exigerUtilisateur();
  const [{ data: agence }, { data: gerant }, { data: planCourant }] = await Promise.all([
    supabase.rpc("agence_courante"),
    supabase.rpc("est_gerant"),
    // Plan effectif : un plan Agence expiré ou suspendu redevient Découverte.
    supabase.rpc("plan_courant"),
  ]);
  const agenceId = agence ?? user.id;
  const { data } = await supabase
    .from("profils")
    .select("nom_agence, plan, telephone, adresse, ville")
    .eq("user_id", agenceId)
    .maybeSingle();
  return {
    agenceId,
    titulaire: agenceId === user.id,
    gerant: gerant !== false,
    nomAgence: data?.nom_agence ?? "Mon agence",
    plan: planCourant ?? data?.plan ?? "gratuit",
    telephone: data?.telephone ?? null,
    adresse: data?.adresse ?? null,
    ville: data?.ville ?? "Kinshasa",
  };
});

/** Réservé aux gérants : renvoie un message d'erreur pour un agent. */
export async function exigerGerant(): Promise<string | null> {
  const { gerant } = await lireProfil();
  return gerant ? null : "Action réservée aux gérants de l'agence.";
}
