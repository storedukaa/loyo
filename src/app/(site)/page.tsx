import Image from "next/image";
import { VignetteQuittance } from "@/components/ecran-accueil";
import { EcranMois } from "@/components/ecran-mois";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { IconeGlobe, IconeQuittance, IconeRelance } from "@/components/icones";
import { styleBouton } from "@/components/ui";
import { site } from "@/config/site";
import { clips, visuels } from "@/config/visuels";

/*
 * Partition scrollcraft de l'accueil (voir scrollcraft/builds/loyo-accueil/BRIEF.md).
 * 1 Reconnaissance : parallaxe (photo et vignette sur deux plans)
 * 2 Tension : pin, les répliques se remplacent
 * 3 Le pic : scrub, l'immeuble s'allume sous le doigt, la façade du registre se remplit
 * 4 Substance : flow, trois fonctions en cascade
 * 5 Surface vivante : reveal, la vraie façade à toucher
 * 6 Tarifs et questions : documents
 * 7 Clôture : pin court, bouton aimanté
 */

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

const repliques = [
  { cue: "0.02 0.3 0.04", texte: "Des reçus écrits à la main, tant qu'il reste des souches." },
  { cue: "0.26 0.54", texte: "Un cahier que personne d'autre ne sait relire." },
  { cue: "0.5 0.78", texte: "Et le bailleur qui appelle de Bruxelles : le 5A a payé ?" },
];

/** Ordre dans lequel les fenêtres de la façade passent au vert (deux restent en retard). */
const ordreFenetres = [9, 3, 0, 6, 10, 1, 7, 4, 11, 2, -1, -1];

export default function Accueil() {
  return (
    <>
      {/* 1. Reconnaissance : une promesse, un bouton, une image sur deux plans. */}
      <section data-sc-act="flow" className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 md:pt-28 md:pb-28">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-[44px] leading-[1.02] font-semibold tracking-[-0.04em] sm:text-6xl md:text-7xl">
            <span className="sm:block">Chaque loyer tracé. </span>
            <span className="sm:block">Chaque bailleur rassuré.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-texte-doux sm:text-xl">
            Le registre des loyers des agences de Kinshasa, Lubumbashi et Kolwezi.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <a href="/inscription" className={`${styleBouton.principal} min-h-13 px-8 text-base`}>
              Essayer gratuitement
            </a>
            <p className="text-sm text-texte-doux">
              Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens, sans carte bancaire.
            </p>
          </div>
        </div>

        <div className="relative mt-16 md:mt-24">
          <div className="overflow-hidden rounded-[28px] bg-encre">
            <div data-sc-parallax="0.06">
              <Image
                src={visuels.crepuscule.src}
                alt={visuels.crepuscule.alt}
                width={visuels.crepuscule.largeur}
                height={visuels.crepuscule.hauteur}
                sizes="(min-width: 1152px) 1152px, 100vw"
                priority
                className="aspect-[4/3] w-full scale-110 object-cover sm:aspect-[16/8]"
              />
            </div>
          </div>
          <div className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8" data-sc-parallax="-0.08">
            <VignetteQuittance />
          </div>
        </div>
      </section>

      {/* 2. Tension : l'écran tient, les répliques se remplacent. */}
      <section data-sc-act="pin" data-sc-span="2.2" aria-label="Aujourd'hui, sans Loyo">
        <div data-sc-stage className="sc-stage flex items-center">
          <div className="mx-auto grid w-full max-w-6xl px-4 sm:px-6">
            {repliques.map((r) => (
              <p
                key={r.texte}
                data-sc-cue={r.cue}
                className="titre col-start-1 row-start-1 max-w-3xl text-[34px] leading-[1.08] font-semibold tracking-[-0.035em] text-texte-doux sm:text-5xl md:text-6xl"
              >
                {r.texte}
              </p>
            ))}
            <p
              data-sc-cue="0.76"
              className="titre col-start-1 row-start-1 max-w-3xl text-[34px] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-5xl md:text-6xl"
            >
              Loyo garde la trace. Tu gardes la confiance.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Le pic : l'immeuble s'allume sous ton défilement, la façade du registre se remplit. */}
      <section data-sc-act="scrub" data-sc-span="3" data-sc-dwell="0.3" className="bg-encre text-sur-encre" aria-label="Un mois avec Loyo">
        <div data-sc-stage className="sc-stage">
          <div className="facade-signature mx-auto grid h-full max-w-6xl content-center gap-6 px-4 py-20 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16 md:py-0">
            <div className="md:self-center">
              <h2 className="text-[34px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
                Chaque loyer payé allume une fenêtre.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-sur-encre-doux sm:text-lg">
                C&apos;est ton mois, dans Loyo. Les fenêtres encore sombres, ce sont les loyers à relancer.
              </p>
              <div className="mt-6 flex items-center gap-5 md:mt-10">
                <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-encre-2 p-2.5" aria-hidden="true">
                  {ordreFenetres.map((i, k) => (
                    <span key={k} className="relative h-5 w-6 rounded-[4px] bg-accent-survol">
                      {i >= 0 ? (
                        <span className="fenetre-payee absolute inset-0 rounded-[4px] bg-succes-doux" style={{ "--i": i } as React.CSSProperties} />
                      ) : (
                        <span className="absolute inset-0 rounded-[4px] bg-danger" />
                      )}
                    </span>
                  ))}
                </div>
                <p className="text-[15px] leading-snug text-sur-encre-doux">
                  <span className="titre chiffres block text-3xl font-semibold text-sur-encre">
                    <span className="compteur" />
                    <span> sur 12</span>
                  </span>
                  loyers encaissés, Mbote Immo
                </p>
              </div>
            </div>
            <div className="relative mx-auto aspect-[9/14] h-[44svh] overflow-hidden rounded-[24px] bg-encre-2 md:h-[78svh]">
              {/* eslint-disable-next-line @next/next/no-img-element -- l'affiche tient l'image tant que le clip n'est pas prêt (moteur scrollcraft). */}
              <img className="sc-stage__poster absolute inset-0 size-full object-cover" src={clips.facade.afficheFin ?? clips.facade.affiche} alt="" />
              <video
                data-sc-scrub
                data-sc-src="/visuels/facade-scrub.mp4"
                data-sc-src-mobile="/visuels/facade-scrub-m.mp4"
                className="absolute inset-0 size-full object-cover"
                muted
                playsInline
                aria-label={clips.facade.description}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Substance : trois fonctions, en cascade. */}
      <section data-sc-act="flow" id="produit" className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:py-32">
        <h2 data-sc-in className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
          Fini le cahier.
        </h2>
        <ul data-sc-stagger="90" className="flex flex-col divide-y divide-bordure border-y border-bordure">
          {fonctions.map(({ Icone, titre, texte }) => (
            <li key={titre} className="flex gap-5 py-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-doux text-accent-texte">
                <Icone className="size-6" />
              </span>
              <div>
                <h3 className="text-xl font-semibold tracking-[-0.02em]">{titre}</h3>
                <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-texte-doux">{texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Surface vivante : la façade, à toucher. */}
      <section data-sc-act="flow" id="demo" className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
              Ton agence, en un coup d&apos;œil.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-texte-doux">
              Chaque bien est une fenêtre. Vert, c&apos;est payé. Rouge, c&apos;est en retard. Touche une fenêtre.
            </p>
          </div>
          <div className="mx-auto mt-14 max-w-5xl" data-sc-reveal="up" data-sc-reveal-at="0.05 0.4">
            <EcranMois />
          </div>
          <div className="mt-12 flex flex-col items-center gap-3 text-center">
            <a href="/inscription" className={`${styleBouton.principal} min-h-12 px-7 text-base`}>
              Essayer avec mes biens
            </a>
            <p className="text-sm text-texte-doux">L&apos;agence d&apos;exemple Mbote Immo se charge en un clic.</p>
          </div>
        </div>
      </section>

      {/* 6. Tarifs. */}
      <section data-sc-act="flow" id="tarifs" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <div data-sc-in className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">Gratuit pour commencer.</h2>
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

      {/* 7. Clôture : la page s'arrête, le bouton répond au pointeur. */}
      <section data-sc-act="pin" data-sc-span="1.15" className="px-4 sm:px-6">
        <div data-sc-stage className="sc-stage flex items-center py-6">
          <div className="mx-auto flex h-full max-h-[40rem] w-full max-w-6xl flex-col items-center justify-center rounded-[28px] bg-encre px-6 text-center text-sur-encre sm:px-10">
            <h2 data-sc-cue="0.04" className="mx-auto max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
              Essaie Loyo ce soir. Ton agence est prête demain.
            </h2>
            <div className="mt-10 flex flex-col items-center gap-4">
              <a
                href="/inscription"
                data-sc-magnet="0.26"
                data-sc-cue="0.04"
                data-sc-rise="0"
                className="inline-flex min-h-13 items-center justify-center rounded-lg bg-surface px-8 text-base font-semibold text-encre transition-colors hover:bg-accent-doux"
              >
                Essayer gratuitement
              </a>
              <p data-sc-cue="0.04" className="text-sm text-sur-encre-doux">
                Une question ? {site.responsable}, le fondateur, répond à{" "}
                <a href={`mailto:${site.contact}`} className="underline underline-offset-4 hover:text-sur-encre">
                  {site.contact}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
