import type { Metadata } from "next";
import Link from "next/link";
import { BoutonEnvoi, Champ, Formulaire } from "@/components/formulaire";
import { Carte } from "@/components/ui";
import { site } from "@/config/site";
import { inscrire } from "../actions";

export const metadata: Metadata = { title: "Créer un compte" };

export default function PageInscription() {
  return (
    <Carte className="p-6">
      <h1 className="text-xl font-semibold tracking-tight">Créer le compte de ton agence</h1>
      <p className="mt-1 mb-6 text-sm text-texte-doux">
        Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens. Sans carte, sans engagement.
      </p>
      <Formulaire action={inscrire}>
        <Champ nom="nom_agence" libelle="Nom de l'agence" placeholder="Mbote Immo" autoComplete="organization" requis />
        <Champ nom="email" libelle="E-mail" type="email" inputMode="email" autoComplete="email" requis />
        <Champ
          nom="mot_de_passe"
          libelle="Mot de passe"
          type="password"
          autoComplete="new-password"
          aide="8 caractères au minimum."
          requis
        />
        <BoutonEnvoi enCours="Création…">Créer mon compte</BoutonEnvoi>
      </Formulaire>
      <p className="mt-6 text-center text-sm text-texte-doux">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-medium text-accent-texte underline-offset-4 hover:underline">
          Se connecter
        </Link>
      </p>
    </Carte>
  );
}
