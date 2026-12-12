import { site } from "@/config/site";
import { formaterMontant } from "@/lib/format";
import { LienBouton } from "./ui";

export function GrilleTarifs() {
  const { gratuit, pro } = site.plans;
  const colonne = "flex flex-col p-6 sm:p-8";
  return (
    <div className="grid overflow-hidden rounded-lg border border-bordure bg-surface md:grid-cols-[1fr_1fr_0.9fr] md:divide-x md:divide-bordure">
      <div className={colonne}>
        <h3 className="text-xl font-semibold">{gratuit.nom}</h3>
        <p className="mt-1 text-[15px] text-texte-doux">{gratuit.resume}</p>
        <p className="titre mt-6 text-4xl font-semibold">0&nbsp;FCFA</p>
        <p className="text-sm text-texte-doux">sans limite de durée</p>
        <ul className="mt-6 flex flex-col gap-2.5 text-[15px]">
          {gratuit.inclus.map((x) => (
            <li key={x} className="flex gap-2.5">
              <Coche />
              {x}
            </li>
          ))}
        </ul>
        <LienBouton href="/inscription" variante="secondaire" className="mt-8">
          Commencer gratuitement
        </LienBouton>
      </div>

      <div className={`${colonne} bg-accent-doux/40 shadow-[inset_0_4px_0_var(--accent)]`}>
        <h3 className="text-xl font-semibold">{pro.nom}</h3>
        <p className="mt-1 text-[15px] text-texte-doux">{pro.resume}</p>
        <p className="titre chiffres mt-6 text-4xl font-semibold">{formaterMontant(pro.prix)}</p>
        <p className="text-sm text-texte-doux">par mois, sans engagement</p>
        <ul className="mt-6 flex flex-col gap-2.5 text-[15px]">
          {pro.inclus.map((x) => (
            <li key={x} className="flex gap-2.5">
              <Coche />
              {x}
            </li>
          ))}
        </ul>
        <LienBouton href="/inscription" className="mt-8">
          Essayer avec mon agence
        </LienBouton>
      </div>

      <div className={`${colonne} border-t border-bordure md:border-t-0`}>
        <h3 className="text-xl font-semibold">{site.surDemande.nom}</h3>
        <p className="mt-1 text-[15px] text-texte-doux">De {pro.limiteBiens + 1} à {site.surDemande.limiteBiens} biens.</p>
        <p className="titre chiffres mt-6 text-4xl font-semibold">{formaterMontant(site.surDemande.prix)}</p>
        <p className="text-sm text-texte-doux">par mois, à partir de</p>
        <p className="mt-6 text-[15px]">On fixe le prix ensemble selon la taille de ton portefeuille.</p>
        <p className="mt-6 text-sm text-texte-doux">Contact : {site.contact}</p>
      </div>
    </div>
  );
}

function Coche() {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m3 8.5 3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
