import { site } from "@/config/site";
import { formaterPrix } from "@/lib/format";
import { LienBouton } from "./ui";

export function GrilleTarifs() {
  const { gratuit, pro } = site.plans;
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_1.15fr_1fr]">
      <article className="flex flex-col rounded-2xl border border-bordure bg-surface p-6 sm:p-8">
        <h3 className="titre text-xl font-semibold">{gratuit.nom}</h3>
        <p className="mt-1 text-[15px] text-texte-doux">{gratuit.resume}</p>
        <p className="titre chiffres mt-8 text-5xl font-semibold tracking-[-0.03em]">{formaterPrix(0)}</p>
        <p className="mt-1 text-sm text-texte-doux">sans limite de durée</p>
        <Liste elements={gratuit.inclus} />
        <LienBouton href="/inscription" variante="secondaire" className="mt-auto w-full">
          Commencer gratuitement
        </LienBouton>
      </article>

      <article className="relative flex flex-col rounded-2xl bg-accent p-6 text-sur-accent shadow-[0_24px_48px_-24px_rgb(11_92_70/0.55)] sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h3 className="titre text-xl font-semibold">{pro.nom}</h3>
          <span className="rounded-full bg-cuivre-doux px-2.5 py-0.5 text-[13px] font-medium text-cuivre">Le plus choisi</span>
        </div>
        <p className="mt-1 text-[15px] text-sur-accent/80">{pro.resume}</p>
        <p className="titre chiffres mt-8 text-5xl font-semibold tracking-[-0.03em]">{formaterPrix(pro.prix)}</p>
        <p className="mt-1 text-sm text-sur-accent/80">par mois, sans engagement</p>
        <Liste elements={pro.inclus} inverse />
        <a
          href="/inscription"
          className="mt-auto inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-surface px-5 text-[15px] font-semibold text-accent-texte transition-colors hover:bg-accent-doux"
        >
          Essayer avec mon agence
        </a>
      </article>

      <article className="flex flex-col rounded-2xl border border-bordure bg-surface p-6 sm:p-8">
        <h3 className="titre text-xl font-semibold">{site.surDemande.nom}</h3>
        <p className="mt-1 text-[15px] text-texte-doux">
          De {pro.limiteBiens + 1} à {site.surDemande.limiteBiens} biens.
        </p>
        <p className="titre chiffres mt-8 text-5xl font-semibold tracking-[-0.03em]">{formaterPrix(site.surDemande.prix)}</p>
        <p className="mt-1 text-sm text-texte-doux">par mois, à partir de</p>
        <Liste
          elements={["Tout le plan Agence", "Reprise de ton registre actuel avec toi", "Formation de ton équipe", "Un interlocuteur direct"]}
        />
        <LienBouton
          href={`mailto:${site.contact}?subject=${encodeURIComponent("Loyo, grand portefeuille")}`}
          variante="secondaire"
          className="mt-auto w-full"
        >
          Parler au fondateur
        </LienBouton>
      </article>
    </div>
  );
}

function Liste({ elements, inverse = false }: { elements: readonly string[]; inverse?: boolean }) {
  return (
    <ul className="mt-8 mb-8 flex flex-col gap-3 text-[15px]">
      {elements.map((x) => (
        <li key={x} className="flex gap-3">
          <svg
            viewBox="0 0 16 16"
            className={`mt-1 size-4 shrink-0 ${inverse ? "text-cuivre-doux" : "text-accent"}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m3 8.5 3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {x}
        </li>
      ))}
    </ul>
  );
}
