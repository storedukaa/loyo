import type { Metadata } from "next";
import { FormulaireAgence } from "@/components/formulaires-personnes";
import { Carte, EnTetePage, LienBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";
import { formaterPrix } from "@/lib/format";

export const metadata: Metadata = { title: "Mon agence" };

export default async function PageAgence() {
  const { user } = await exigerUtilisateur();
  const { nomAgence, plan, telephone, adresse, ville } = await lireProfil();
  const p = planDe(plan);
  return (
    <div className="max-w-xl">
      <EnTetePage titre="Mon agence" description={user.email ?? undefined} />
      <Carte className="p-4 sm:p-6">
        <FormulaireAgence nomAgence={nomAgence} telephone={telephone} adresse={adresse} ville={ville} />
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
