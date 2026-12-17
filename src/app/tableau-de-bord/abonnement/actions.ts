"use server";

import { redirect } from "next/navigation";
import { exigerGerant, exigerUtilisateur, lireProfil } from "@/lib/auth";
import { origine } from "@/lib/origine";
import { creerSession, messageErreurSaspay, saspayActif, tarifMensuel } from "@/lib/saspay";
import type { EtatFormulaire } from "@/lib/validation";

/** Ouvre une page de paiement SaSPay pour un mois du plan Agence, puis y envoie le gérant. */
export async function payerAvecSaspay(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase, user } = await exigerUtilisateur();
  const refus = await exigerGerant();
  if (refus) return { erreur: refus };
  if (!saspayActif()) return { erreur: "Le paiement en ligne n'est pas encore ouvert. Écris-nous." };
  if (form.get("confirmer") !== "oui") return { erreur: "Recharge la page puis réessaie." };
  if (!user.email) return { erreur: "Ton compte n'a pas d'adresse e-mail. Écris-nous." };

  const { agenceId, nomAgence, telephone } = await lireProfil();
  const { montant, devise } = tarifMensuel();

  let url: string;
  try {
    const session = await creerSession({
      montant,
      devise,
      email: user.email,
      nom: nomAgence,
      telephone,
      retour: `${await origine()}/tableau-de-bord/abonnement?retour=1`,
      agenceId,
    });
    const { error } = await supabase.rpc("saspay_enregistrer_session", {
      p_session: session.id,
      p_montant: montant,
      p_devise: devise,
    });
    if (error) {
      if (error.message.includes("trop_de_sessions")) return { erreur: "Trop de tentatives. Réessaie dans une heure." };
      return { erreur: "Impossible de préparer le paiement. Réessaie." };
    }
    url = session.checkout_url;
  } catch (e) {
    console.error("[saspay] création de session", e);
    return { erreur: messageErreurSaspay(e) };
  }
  redirect(url);
}
