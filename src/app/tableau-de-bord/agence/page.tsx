import type { Metadata } from "next";
import { FormulaireAgence } from "@/components/formulaires-personnes";
import { Carte, EnTetePage, LienBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";
import { formaterPrix } from "@/lib/format";

export const metadata: Metadata = { title: "Mon agence" };

export default async function PageAgence() {
  const { user } = await exigerUtilisateur();
  const { nomAgence, plan, telephone, adresse, ville, gerant } = await lireProfil();
  const p = planDe(plan);
  return (
    <div className="max-w-xl">
      <EnTetePage titre="Mon agence" description={user.email ?? undefined} />
      <Carte className="p-4 sm:p-6">
        {gerant ? (
          <FormulaireAgence nomAgence={nomAgence} telephone={telephone} adresse={adresse} ville={ville} />
        ) : (
          <>
            <p className="font-semibold">{nomAgence}</p>
            <p className="text-sm text-texte-doux">{[adresse, ville].filter(Boolean).join(", ")}</p>
            <p className="mt-3 text-sm text-texte-doux">Seul un gérant modifie les informations de l&apos;agence.</p>
          </>
        )}
      </Carte>
      <Carte className="mt-4 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
        <div>
          <h2 className="font-semibold">Équipe et journal</h2>
          <p className="text-sm text-texte-doux">Invite tes agents, vois qui a encaissé quoi.</p>
        </div>
        <LienBouton href="/tableau-de-bord/equipe" variante="secondaire">
          Ouvrir
        </LienBouton>
      </Carte>
      <Carte className="mt-4 p-4 sm:p-6">
        <h2 className="text-sm font-medium text-texte-doux">Plan actuel</h2>
        <p className="mt-1 text-lg font-semibold">{p.nom}</p>
        <p className="text-sm text-texte-doux">
          Jusqu&apos;à {p.limiteBiens} biens, {p.prix ? `${formaterPrix(p.prix)} par mois` : "gratuit"}
        </p>
        <LienBouton href="/tarifs" variante="secondaire" className="mt-4">
          Voir les tarifs
        </LienBouton>
      </Carte>
    </div>
  );
}
