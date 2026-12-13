import type { Metadata } from "next";
import Link from "next/link";
import { BoutonEnvoi, Champ, Formulaire } from "@/components/formulaire";
import { Carte, Message } from "@/components/ui";
import { lireSuite } from "@/lib/validation";
import { connecter } from "../actions";

export const metadata: Metadata = { title: "Connexion" };

export default async function PageConnexion({ searchParams }: PageProps<"/connexion">) {
  const sp = await searchParams;
  const erreur = sp.erreur;
  const suite = lireSuite(sp.suite);
  return (
    <Carte className="p-6">
      <h1 className="text-xl font-semibold tracking-tight">Connexion</h1>
      <p className="mt-1 mb-6 text-sm text-texte-doux">Retrouve les loyers de ton agence.</p>
      {erreur === "confirme" ? (
        <div className="mb-4">
          <Message type="succes">Ton e-mail est confirmé. Connecte-toi pour ouvrir ton espace.</Message>
        </div>
      ) : null}
      {erreur === "lien" ? (
        <div className="mb-4">
          <Message type="erreur">Ce lien n&apos;est plus valable. Connecte-toi ou recommence l&apos;inscription.</Message>
        </div>
      ) : null}
      {suite ? (
        <div className="mb-4">
          <Message type="info">Connecte-toi pour rejoindre l&apos;équipe qui t&apos;a invité.</Message>
        </div>
      ) : null}
      <Formulaire action={connecter}>
        {suite ? <input type="hidden" name="suite" value={suite} /> : null}
        <Champ nom="email" libelle="E-mail" type="email" inputMode="email" autoComplete="email" requis />
        <Champ nom="mot_de_passe" libelle="Mot de passe" type="password" autoComplete="current-password" requis />
        <BoutonEnvoi enCours="Connexion…">Se connecter</BoutonEnvoi>
      </Formulaire>
      <p className="mt-6 text-center text-sm text-texte-doux">
        Pas encore de compte ?{" "}
        <Link href={suite ? `/inscription?suite=${encodeURIComponent(suite)}` : "/inscription"} className="font-medium text-accent-texte underline-offset-4 hover:underline">
          Créer un compte
        </Link>
      </p>
    </Carte>
  );
}
