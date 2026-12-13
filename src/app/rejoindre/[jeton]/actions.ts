"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerUtilisateur } from "@/lib/auth";

const MESSAGES: Record<string, string> = {
  invalide: "Ce lien n'est plus valable. Demande un nouveau lien à ton agence.",
  soi_meme: "C'est ton propre lien d'invitation : envoie-le à la personne à inviter.",
  deja_membre: "Tu fais déjà partie d'une équipe. Quitte-la d'abord depuis la page Équipe.",
  compte_occupe:
    "Ce compte gère déjà ses propres biens ou sa propre équipe. Crée un autre compte avec une autre adresse e-mail pour rejoindre cette agence.",
  connexion: "Connecte-toi d'abord.",
};

export async function rejoindre(jeton: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  if (typeof jeton !== "string" || !/^[0-9a-f]{32,128}$/i.test(jeton)) return { erreur: MESSAGES.invalide };
  const { data, error } = await supabase.rpc("rejoindre_agence", { p_jeton: jeton });
  if (error) return { erreur: "Impossible de rejoindre l'équipe. Réessaie." };
  if (data !== "ok" && data !== "deja_ici") return { erreur: MESSAGES[data] ?? MESSAGES.invalide };
  revalidatePath("/tableau-de-bord", "layout");
  redirect("/tableau-de-bord");
}
