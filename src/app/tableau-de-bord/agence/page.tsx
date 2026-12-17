import type { Metadata } from "next";
import { FormulaireAgence } from "@/components/formulaires-personnes";
import { Carte, EnTetePage, LienBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe, site } from "@/config/site";
import { formaterPrix } from "@/lib/format";
import { saspayActif } from "@/lib/saspay";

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
      <Carte className="mt-4 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
        <div>
          <h2 className="font-semibold">Exporter le registre</h2>
          <p className="text-sm text-texte-doux">Toutes tes échéances et encaissements, en fichier lisible par Excel.</p>
        </div>
        <a
          href="/tableau-de-bord/export"
          download
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-bordure-forte bg-surface px-4 text-sm font-medium hover:bg-surface-2"
        >
          Télécharger le CSV
        </a>
      </Carte>
      <Carte className="mt-4 p-4 sm:p-6">
        <h2 className="text-sm font-medium text-texte-doux">Plan actuel</h2>
        <p className="mt-1 text-lg font-semibold">{p.nom}</p>
        <p className="text-sm text-texte-doux">
          Jusqu&apos;à {p.limiteBiens} biens, {p.prix ? `${formaterPrix(p.prix)} par mois` : "gratuit"}
        </p>
        {plan !== "pro" && gerant ? (
          <>
            <p className="mt-4 text-sm">
              Passe au plan {site.plans.pro.nom} : {site.plans.pro.limiteBiens} biens, {formaterPrix(site.plans.pro.prix)}{" "}
              par mois, payé en Mobile Money ou par carte. {saspayActif() ? "Ton plan s'active dès que le paiement est confirmé." : "Ton plan est activé dans la journée."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LienBouton href={saspayActif() ? "/tableau-de-bord/abonnement" : lienPaiement(user.email ?? "", nomAgence)}>Passer au plan {site.plans.pro.nom}</LienBouton>
              <LienBouton href="/tarifs" variante="secondaire">
                Voir les tarifs
              </LienBouton>
            </div>
          </>
        ) : (
          <LienBouton href={saspayActif() ? "/tableau-de-bord/abonnement" : "/tarifs"} variante="secondaire" className="mt-4">
            {saspayActif() ? "Gérer l'abonnement" : "Voir les tarifs"}
          </LienBouton>
        )}
      </Carte>
    </div>
  );
}

function lienPaiement(email: string, nomAgence: string) {
  if (site.paiementAgence) return site.paiementAgence;
  const sujet = `Plan ${site.plans.pro.nom} pour ${nomAgence}`;
  const corps = `Bonjour,\n\nJe veux passer au plan ${site.plans.pro.nom} pour l'agence ${nomAgence} (compte ${email}).\nComment je paie ?\n\nMerci`;
  return `mailto:${site.contact}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
}
