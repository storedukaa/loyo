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

/** Profil de l'agence connectée (nom, plan). */
export const lireProfil = cache(async () => {
  const { supabase, user } = await exigerUtilisateur();
  const { data } = await supabase
    .from("profils")
    .select("nom_agence, plan, telephone, adresse, ville")
    .eq("user_id", user.id)
    .maybeSingle();
  return {
    nomAgence: data?.nom_agence ?? "Mon agence",
    plan: data?.plan ?? "gratuit",
    telephone: data?.telephone ?? null,
    adresse: data?.adresse ?? null,
    ville: data?.ville ?? "Kinshasa",
  };
});
