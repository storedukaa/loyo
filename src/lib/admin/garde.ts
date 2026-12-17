import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { exigerUtilisateur } from "@/lib/auth";
import { creerClientServeur } from "@/lib/supabase/server";

/**
 * Porte de l'espace admin, pour les pages et les lectures.
 * Pas connecté : /connexion. Connecté sans être admin : 404, pour ne pas révéler que /admin existe.
 * La base revérifie est_admin() dans chaque fonction admin_* : ce contrôle n'est pas le seul.
 */
export const exigerAdmin = cache(async () => {
  const { supabase, user } = await exigerUtilisateur();
  const { data, error } = await supabase.rpc("est_admin");
  if (error || data !== true) notFound();
  return { supabase, user };
});

/**
 * Pour les Server Actions : renvoie le client si l'appelant est admin, sinon null.
 * Ne redirige pas : l'action répond simplement « refusé ».
 */
export async function verifierAdmin() {
  const supabase = await creerClientServeur();
  const { data: utilisateur } = await supabase.auth.getUser();
  if (!utilisateur.user) return null;
  const { data, error } = await supabase.rpc("est_admin");
  if (error || data !== true) return null;
  return { supabase, user: utilisateur.user };
}
