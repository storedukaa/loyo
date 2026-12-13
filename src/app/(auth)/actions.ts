"use server";

import { redirect } from "next/navigation";
import { creerClientServeur } from "@/lib/supabase/server";
import { origine } from "@/lib/origine";
import { ErreursChamps, lireEmail, lireSuite, lireTexte, type EtatFormulaire } from "@/lib/validation";

function lireMotDePasse(form: FormData, e: ErreursChamps): string | null {
  const v = form.get("mot_de_passe");
  const mdp = typeof v === "string" ? v : "";
  if (!mdp) {
    e.ajouter("mot_de_passe", "Mot de passe : obligatoire.");
    return null;
  }
  if (mdp.length < 8) e.ajouter("mot_de_passe", "Mot de passe : au moins 8 caractères.");
  if (mdp.length > 72) e.ajouter("mot_de_passe", "Mot de passe : 72 caractères au maximum.");
  return mdp;
}

export async function inscrire(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const e = new ErreursChamps();
  const nomAgence = lireTexte(form, "nom_agence", e, { libelle: "Nom de l'agence", max: 80 });
  const email = lireEmail(form, "email", e, { requis: true });
  const mdp = lireMotDePasse(form, e);
  if (!e.vide || !nomAgence || !email || !mdp) return e.etat();
  const suite = lireSuite(form.get("suite"));

  const supabase = await creerClientServeur();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: mdp,
    options: {
      data: { nom_agence: nomAgence },
      emailRedirectTo: `${await origine()}/auth/confirm${suite ? `?suite=${encodeURIComponent(suite)}` : ""}`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists") return { erreur: "Un compte existe déjà avec cet e-mail. Connecte-toi." };
    if (error.code === "weak_password") return { erreur: "Mot de passe trop faible. Choisis-en un plus long." };
    if (error.status === 429) return { erreur: "Trop de tentatives. Réessaie dans quelques minutes." };
    return { erreur: "L'inscription n'a pas abouti. Réessaie dans un instant." };
  }

  if (data.session) redirect(suite ?? "/tableau-de-bord");
  return {
    succes: `C'est presque fini : ouvre l'e-mail envoyé à ${email} et clique sur le lien pour activer ton compte.`,
  };
}

export async function connecter(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const e = new ErreursChamps();
  const email = lireEmail(form, "email", e, { requis: true });
  const v = form.get("mot_de_passe");
  const mdp = typeof v === "string" ? v : "";
  if (!mdp) e.ajouter("mot_de_passe", "Mot de passe : obligatoire.");
  if (!e.vide || !email) return e.etat();

  const supabase = await creerClientServeur();
  const { error } = await supabase.auth.signInWithPassword({ email, password: mdp });
  if (error) {
    if (error.code === "email_not_confirmed")
      return { erreur: "Ton e-mail n'est pas encore confirmé. Ouvre le lien reçu à l'inscription." };
    if (error.status === 429) return { erreur: "Trop de tentatives. Réessaie dans quelques minutes." };
    if (!error.status || error.status >= 500)
      return { erreur: "Le serveur ne répond pas. Vérifie ta connexion et réessaie." };
    return { erreur: "E-mail ou mot de passe incorrect." };
  }
  redirect(lireSuite(form.get("suite")) ?? "/tableau-de-bord");
}

export async function deconnecter() {
  const supabase = await creerClientServeur();
  await supabase.auth.signOut();
  redirect("/");
}
