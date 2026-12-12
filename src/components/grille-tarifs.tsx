import { site } from "@/config/site";
import { formaterMontant } from "@/lib/format";
import { LienBouton } from "./ui";

export function GrilleTarifs() {
  const { gratuit, pro } = site.plans;
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1fr_0.8fr]">
      <div className="flex flex-col rounded-xl border border-bordure bg-surface p-6">
        <h3 className="font-semibold">{gratuit.nom}</h3>
        <p className="mt-1 text-sm text-texte-doux">{gratuit.resume}</p>
        <p className="mt-5 text-3xl font-semibold tracking-tight">Gratuit</p>
        <p className="text-sm text-texte-doux">sans limite de durée</p>
        <ul className="mt-6 flex flex-col gap-2 text-sm">
          {gratuit.inclus.map((x) => (
            <li key={x} className="flex gap-2">
              <span className="text-accent-texte" aria-hidden="true">✓</span>
              {x}
            </li>
          ))}
        </ul>
        <LienBouton href="/inscription" variante="secondaire" className="mt-8">
          Commencer gratuitement
        </LienBouton>
      </div>

      <div className="flex flex-col rounded-xl border-2 border-accent bg-surface p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">{pro.nom}</h3>
          <span className="rounded-full bg-accent-doux px-2.5 py-0.5 text-xs font-medium text-accent-texte">Le plus choisi</span>
        </div>
        <p className="mt-1 text-sm text-texte-doux">{pro.resume}</p>
        <p className="chiffres mt-5 text-3xl font-semibold tracking-tight">{formaterMontant(pro.prix)}</p>
        <p className="text-sm text-texte-doux">par mois, sans engagement</p>
        <ul className="mt-6 flex flex-col gap-2 text-sm">
          {pro.inclus.map((x) => (
            <li key={x} className="flex gap-2">
              <span className="text-accent-texte" aria-hidden="true">✓</span>
              {x}
            </li>
          ))}
        </ul>
        <LienBouton href="/inscription" className="mt-8">
          Essayer avec mon agence
        </LienBouton>
      </div>

      <div className="flex flex-col rounded-xl border border-dashed border-bordure-forte p-6">
        <h3 className="font-semibold">{site.surDemande.nom}</h3>
        <p className="mt-1 text-sm text-texte-doux">{site.surDemande.resume}</p>
        <p className="mt-5 text-sm">
          Au-delà de {pro.limiteBiens} biens, on fixe le prix ensemble selon ton portefeuille.
        </p>
        <p className="mt-auto pt-8 text-sm text-texte-doux">Contact : {site.contact}</p>
      </div>
    </div>
  );
}
