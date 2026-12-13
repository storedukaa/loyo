import type { Metadata } from "next";
import Link from "next/link";
import { BoutonEnvoi, Champ, Formulaire } from "@/components/formulaire";
import { Carte } from "@/components/ui";
import { site } from "@/config/site";
import { lireSuite } from "@/lib/validation";
import { inscrire } from "../actions";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function PageInscription({ searchParams }: PageProps<"/inscription">) {
  const suite = lireSuite((await searchParams).suite);
  return (
    <Carte className="p-6">
      <h1 className="text-xl font-semibold tracking-tight">
        {suite ? "Crée ton compte pour rejoindre l'équipe" : "Créer le compte de ton agence"}
      </h1>
      <p className="mt-1 mb-6 text-sm text-texte-doux">
        {suite
          ? "Tu travailleras sur les biens et les loyers de l'agence qui t'a invité."
          : `Gratuit jusqu'à ${site.plans.gratuit.limiteBiens} biens. Sans carte, sans engagement.`}
      </p>
      <Formulaire action={inscrire}>
        {suite ? <input type="hidden" name="suite" value={suite} /> : null}
        <Champ
          nom="nom_agence"
          libelle={suite ? "Ton nom" : "Nom de l'agence"}
          placeholder={suite ? "Grâce Mbuyi" : "Mbote Immo"}
          autoComplete={suite ? "name" : "organization"}
          requis
        />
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
        <Link href={suite ? `/connexion?suite=${encodeURIComponent(suite)}` : "/connexion"} className="font-medium text-accent-texte underline-offset-4 hover:underline">
          Se connecter
        </Link>
      </p>
    </Carte>
  );
}
