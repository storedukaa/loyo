import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { LienBouton, Message } from "@/components/ui";
import { creerClientServeur } from "@/lib/supabase/server";
import { BoutonRejoindre } from "./bouton";

export const metadata: Metadata = {
  title: "Rejoindre une équipe",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const JETON = /^[0-9a-f]{32,128}$/i;

export default async function PageRejoindre({ params }: PageProps<"/rejoindre/[jeton]">) {
  const { jeton } = await params;
  if (!JETON.test(jeton)) return <Cadre titre="Lien d'invitation invalide" texte="Demande un nouveau lien à ton agence." />;

  const supabase = await creerClientServeur();
  const { data: auth } = await supabase.auth.getUser();
  // Pas encore connecté : on passe par l'inscription, puis on revient ici.
  if (!auth.user) redirect(`/inscription?suite=${encodeURIComponent(`/rejoindre/${jeton}`)}`);

  const { data } = await supabase.rpc("invitation_agence", { p_jeton: jeton });
  const inv = data?.[0];
  if (!inv || !inv.valide)
    return <Cadre titre="Ce lien n'est plus valable" texte="Il a déjà servi ou il a expiré. Demande un nouveau lien à ton agence." />;

  return (
    <Cadre
      titre={`Rejoindre ${inv.agence ?? "l'agence"}`}
      texte={`Tu rejoins l'équipe comme ${inv.role === "gerant" ? "gérant" : "agent"}. Tu verras les biens, les locataires et les loyers de l'agence, connecté avec ${auth.user.email}.`}
    >
      <BoutonRejoindre jeton={jeton} />
    </Cadre>
  );
}

function Cadre({ titre, texte, children }: { titre: string; texte: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
      <Logo taille={28} />
      <h1 className="titre mt-8 text-2xl font-semibold text-balance">{titre}</h1>
      <p className="mt-2 text-texte-doux text-pretty">{texte}</p>
      <div className="mt-6">
        {children ?? (
          <LienBouton href="/tableau-de-bord" variante="secondaire">
            Aller à mon espace
          </LienBouton>
        )}
      </div>
      <noscript>
        <div className="mt-4">
          <Message type="info">Active JavaScript pour rejoindre l&apos;équipe.</Message>
        </div>
      </noscript>
    </div>
  );
}
