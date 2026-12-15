import Image from "next/image";
import { VignetteQuittance } from "@/components/ecran-accueil";
import { EcranMois } from "@/components/ecran-mois";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { IconeGlobe, IconeQuittance, IconeRelance } from "@/components/icones";
import { LienBouton } from "@/components/ui";
import { site } from "@/config/site";
import { visuels } from "@/config/visuels";

const fonctions = [
  {
    Icone: IconeQuittance,
    titre: "Une quittance à chaque paiement",
    texte: "Espèces, M-Pesa ou virement, en dollars ou en francs. La quittance numérotée part sur WhatsApp.",
  },
  {
    Icone: IconeRelance,
    titre: "Les retards, déjà relancés",
    texte: "Les loyers en retard remontent en premier. Le message est écrit : tu n'as qu'à l'envoyer.",
  },
  {
    Icone: IconeGlobe,
    titre: "Le bailleur suit tout, de loin",
    texte: "Un lien pour chaque bailleur. Depuis Paris ou Bruxelles, il voit ses loyers et son reversement.",
  },
];

export default function Accueil() {
  return (
    <>
      {/* Ouverture : une promesse, un bouton, une image. Rien d'autre. */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 md:pt-28 md:pb-28">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-[44px] leading-[1.02] font-semibold tracking-[-0.04em] sm:text-6xl md:text-7xl">
            <span className="sm:block">Chaque loyer tracé. </span>
            <span className="sm:block">Chaque bailleur rassuré.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-texte-doux sm:text-xl">
            Le registre des loyers des agences de Kinshasa, Lubumbashi et Kolwezi.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <LienBouton href="/inscription" className="min-h-13 px-8 text-base">
              Essayer gratuitement
            </LienBouton>
            <p className="text-sm text-texte-doux">
              Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens, sans carte bancaire.
            </p>
          </div>
        </div>

        <div className="poser relative mt-16 md:mt-24">
          <div className="overflow-hidden rounded-[28px] bg-encre">
            <Image
              src={visuels.crepuscule.src}
              alt={visuels.crepuscule.alt}
              width={visuels.crepuscule.largeur}
              height={visuels.crepuscule.hauteur}
              sizes="(min-width: 1152px) 1152px, 100vw"
              priority
              className="aspect-[4/3] w-full object-cover sm:aspect-[16/8]"
            />
          </div>
          <div className="poser absolute bottom-4 left-4 sm:bottom-8 sm:left-8" style={{ animationDelay: "500ms" }}>
            <VignetteQuittance />
          </div>
        </div>
      </section>

      {/* Trois choses, pas plus. */}
      <section id="produit" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <h2 className="mx-auto max-w-2xl text-center text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
          Fini le cahier. Loyo garde la trace.
        </h2>
        <ul className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {fonctions.map(({ Icone, titre, texte }) => (
            <li key={titre} className="text-center md:text-left">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent-doux text-accent-texte md:mx-0">
                <Icone className="size-6" />
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em]">{titre}</h3>
              <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-texte-doux md:mx-0">{texte}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* La façade : le produit lui-même, à toucher. */}
      <section id="demo" className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
              Ton agence, en un coup d&apos;œil.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-texte-doux">
              Chaque bien est une fenêtre. Vert, c&apos;est payé. Rouge, c&apos;est en retard. Touche une fenêtre.
            </p>
          </div>
          <div className="mx-auto mt-14 max-w-5xl">
            <EcranMois />
          </div>
          <div className="mt-12 flex flex-col items-center gap-3 text-center">
            <LienBouton href="/inscription" className="min-h-12 px-7 text-base">
              Essayer avec mes biens
            </LienBouton>
            <p className="text-sm text-texte-doux">L&apos;agence d&apos;exemple Mbote Immo se charge en un clic.</p>
          </div>
        </div>
      </section>

      {/* Tarifs. */}
      <section id="tarifs" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
            Gratuit pour commencer.
          </h2>
          <p className="mt-5 text-lg text-texte-doux">
            Puis {site.plans.pro.prix} USD par mois quand tout ton portefeuille est dans Loyo. Sans engagement.
          </p>
        </div>
        <div className="mt-14">
          <GrilleTarifs />
        </div>
      </section>

      {/* Questions. */}
      <section className="border-t border-bordure">
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 md:py-28">
          <h2 className="text-center text-4xl leading-[1.05] font-semibold tracking-[-0.035em]">Tes questions</h2>
          <div className="mt-10">
            <Faq />
          </div>
        </div>
      </section>

      {/* Fin : une seule invitation. */}
      <section className="px-4 pb-20 sm:px-6 md:pb-28">
        <div className="mx-auto max-w-6xl rounded-[28px] bg-encre px-6 py-16 text-center text-sur-encre sm:px-10 md:py-24">
          <h2 className="mx-auto max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
            Essaie Loyo ce soir. Ton agence est prête demain.
          </h2>
          <div className="mt-10 flex flex-col items-center gap-4">
            <a
              href="/inscription"
              className="inline-flex min-h-13 items-center justify-center rounded-lg bg-surface px-8 text-base font-semibold text-encre transition-colors hover:bg-accent-doux"
            >
              Essayer gratuitement
            </a>
            <p className="text-sm text-sur-encre-doux">
              Une question ? {site.responsable}, le fondateur, répond à{" "}
              <a href={`mailto:${site.contact}`} className="underline underline-offset-4 hover:text-sur-encre">
                {site.contact}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
