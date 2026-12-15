import Image from "next/image";
import Link from "next/link";
import { EcranAccueil, VignetteQuittance } from "@/components/ecran-accueil";
import { EcranMois } from "@/components/ecran-mois";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import {
  IconeCoche,
  IconeCourrier,
  IconeDevises,
  IconeGarantie,
  IconeGlobe,
  IconeJournal,
  IconeLecture,
  IconeQuittance,
  IconeRelance,
} from "@/components/icones";
import { LienBouton } from "@/components/ui";
import { Video } from "@/components/video";
import { site } from "@/config/site";
import { clips, visuels } from "@/config/visuels";
import { formaterMontant } from "@/lib/format";

const moyens = ["M-Pesa", "Orange Money", "Airtel Money", "Virement", "Espèces USD et CDF"];

const fonctions = [
  {
    Icone: IconeQuittance,
    titre: "Une quittance numérotée à chaque paiement",
    texte: "Espèces, M-Pesa ou virement : chaque paiement produit une quittance que le locataire ouvre en ligne. Elle part sur WhatsApp.",
  },
  {
    Icone: IconeRelance,
    titre: "La relance est déjà écrite",
    texte: "Les retards remontent en premier. Le message est prêt, au bon numéro, avec le bon montant. Tu l'envoies depuis ton téléphone.",
  },
  {
    Icone: IconeGlobe,
    titre: "Un rapport pour chaque bailleur",
    texte: "Un lien personnel, sans compte à créer. À Paris, Bruxelles ou Toronto, il voit ses biens, ses loyers et ce que tu vas lui reverser.",
  },
  {
    Icone: IconeDevises,
    titre: "Dollars et francs, jamais mélangés",
    texte: "Chaque bail a sa devise. Si le locataire paie en francs un loyer en dollars, tu notes le taux du jour. Les totaux restent séparés.",
  },
  {
    Icone: IconeGarantie,
    titre: "Garanties, charges et reversements",
    texte: "La garantie versée, la retenue, la restitution. Ta commission et les dépenses sont déduites : le reversement est calculé.",
  },
  {
    Icone: IconeJournal,
    titre: "Ton équipe, et un journal",
    texte: "Gérants et agents ont chacun leur compte. Un agent encaisse, il n'efface rien. Le journal dit qui a fait quoi, et quand.",
  },
];

/** Encaissements du bailleur d'exemple, mois par mois (inventés). */
const encaissements = [1120, 1530, 1530, 1350, 1530, 1530, 1700, 1530, 1530, 1850, 1850, 1850];
const moisCourts = ["janv.", "", "mars", "", "mai", "", "juil.", "", "sept.", "", "nov.", ""];

export default function Accueil() {
  const max = Math.max(...encaissements);
  return (
    <>
      {/* Ouverture : la promesse à gauche, la scène à droite (l'immeuble, puis l'écran de Loyo). */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 md:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 lg:pt-20 lg:pb-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-doux px-3 py-1 text-[13px] font-medium text-accent-texte">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            Registre des baux : la loi arrive
          </p>
          <h1 className="mt-6 text-[44px] leading-[1.02] font-semibold tracking-[-0.04em] sm:text-[56px] lg:text-[52px] xl:text-[54px]">
            <span className="sm:block">Chaque loyer. </span>
            <span className="sm:block">Chaque reçu. </span>
            <span className="sm:block">Chaque dollar tracé.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-texte-doux">
            Loyo tient le registre des loyers des agences de Kinshasa, Lubumbashi et Kolwezi : baux en dollars ou en
            francs, paiements M-Pesa, quittances numérotées et reversements que le bailleur suit depuis Bruxelles.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LienBouton href="/inscription" className="min-h-12 px-6 text-base">
              Créer mon agence gratuitement
            </LienBouton>
            <LienBouton href="/#demo" variante="secondaire" className="min-h-12 px-5 text-base">
              <IconeLecture className="size-[18px]" /> Voir l&apos;exemple
            </LienBouton>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-texte-doux">
            {["Sans carte bancaire", `Gratuit jusqu'à ${site.plans.gratuit.limiteBiens} biens`, "Quittances sur WhatsApp"].map((x) => (
              <li key={x} className="flex items-center gap-1.5">
                <IconeCoche className="size-4 text-accent" />
                {x}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="poser relative overflow-hidden rounded-[28px] bg-encre">
            <Image
              src={visuels.crepuscule.src}
              alt={visuels.crepuscule.alt}
              width={visuels.crepuscule.largeur}
              height={visuels.crepuscule.hauteur}
              sizes="(min-width: 1024px) 560px, 100vw"
              priority
              className="aspect-[4/3] w-full object-cover object-[50%_30%] lg:aspect-[4/5]"
            />
          </div>
          <div className="poser absolute top-4 left-4 hidden sm:block lg:top-8 lg:-left-10" style={{ animationDelay: "420ms" }}>
            <VignetteQuittance />
          </div>
          <div
            className="poser relative -mt-20 px-3 sm:-mt-28 sm:px-8 lg:absolute lg:right-6 lg:-bottom-10 lg:-left-16 lg:mt-0 lg:px-0"
            style={{ animationDelay: "220ms" }}
          >
            <EcranAccueil />
          </div>
        </div>
      </section>

      {/* Les moyens de paiement que Loyo sait noter. */}
      <section aria-label="Moyens de paiement suivis" className="border-y border-bordure bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {moyens.map((m) => (
              <li key={m} className="titre text-base font-semibold tracking-[-0.01em] text-texte-doux">
                {m}
              </li>
            ))}
          </ul>
          <p className="text-sm text-texte-doux">Chaque paiement garde son moyen, sa date et sa devise.</p>
        </div>
      </section>

      {/* Ce que fait Loyo. */}
      <section id="produit" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
          <h2 className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
            Tout ce qu&apos;un gérant fait sur cahier, enfin au même endroit.
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-texte-doux lg:justify-self-end">
            De 5 à 200 biens : tu encaisses, tu relances, tu reverses, avec une preuve à chaque étape. Ton fichier Excel
            s&apos;importe en une fois.
          </p>
        </div>
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[24px] border border-bordure bg-bordure sm:grid-cols-2 lg:grid-cols-3">
          {fonctions.map(({ Icone, titre, texte }) => (
            <li key={titre} className="bg-surface p-6 sm:p-7">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent-doux text-accent-texte">
                <Icone className="size-[22px]" />
              </span>
              <h3 className="mt-6 text-lg leading-snug font-semibold tracking-[-0.015em]">{titre}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-texte-doux">{texte}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* La loi qui change, et les bailleurs à l'étranger. */}
      <section className="border-y border-bordure bg-surface-2/60">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-28">
          <div className="grid gap-4 lg:grid-cols-2">
            <article id="conformite" className="flex flex-col rounded-[24px] border border-bordure bg-surface p-6 sm:p-9">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-texte-doux">
                <span className="rounded-md bg-encre px-2 py-1 font-medium text-sur-encre">9 avril 2027</span>
                Fin du cash en devises, registre des baux en préparation
              </p>
              <h2 className="mt-6 text-3xl leading-[1.08] font-semibold tracking-[-0.03em] sm:text-4xl">
                La loi change. Prends de l&apos;avance.
              </h2>
              <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-texte-doux">
                Les loyers en dollars passeront par le mobile money, le virement ou la carte. Avec Loyo, chaque paiement
                a déjà son moyen, sa date et sa quittance.
              </p>
              <dl className="mt-8 grid grid-cols-1 gap-2 min-[440px]:grid-cols-3 sm:gap-3">
                <Repere valeur="Avril 2027" libelle="fin du cash en devises" />
                <Repere valeur="3 mois" libelle="de garantie au plus" />
                <Repere valeur="USD + CDF" libelle="chaque bail dans sa devise" accent />
              </dl>
              <ul className="mt-8 flex flex-col gap-3.5 text-[15px] leading-relaxed">
                <Point>
                  La Banque centrale du Congo interdit les paiements en espèces en devises à partir du 9 avril 2027.
                </Point>
                <Point>La garantie est plafonnée à trois mois de loyer, six pour un local commercial. Loyo garde le versé, la retenue et la restitution.</Point>
                <Point>
                  La nouvelle loi sur les baux, adoptée par l&apos;Assemblée en juin 2026, est au Sénat : loyers en francs,
                  registre national des baux. Tes baux sont déjà en ordre.
                </Point>
              </ul>
            </article>

            <article id="bailleurs" className="relative flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-[24px] bg-encre p-4 sm:p-6">
              <Video {...clips.bailleur} className="absolute inset-0 size-full object-cover" />
              <div className="relative rounded-[20px] border border-bordure bg-surface p-5 sm:p-6">
                <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] sm:text-3xl">
                  Ses immeubles à Kinshasa, ses yeux à Paris.
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-texte-doux">
                  Chaque bailleur reçoit un lien. Il voit ses loyers mois par mois et ce que tu vas lui reverser, sans
                  appeler.
                </p>
                <div className="mt-5 rounded-2xl border border-bordure bg-fond p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium">J.-P. Mukendi, 3 biens</p>
                    <p className="text-xs text-texte-doux">Exemple, 2026</p>
                  </div>
                  <div className="mt-4 flex h-24 items-end gap-1.5" aria-hidden="true">
                    {encaissements.map((v, i) => (
                      <span
                        key={i}
                        className={`flex-1 rounded-t-[5px] ${i >= 9 ? "bg-accent" : "bg-accent-doux"}`}
                        style={{ height: `${Math.round((v / max) * 100)}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-1.5 flex gap-1.5 text-[10px] text-texte-doux" aria-hidden="true">
                    {moisCourts.map((m, i) => (
                      <span key={i} className="flex-1 text-center">
                        {m}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-bordure pt-3">
                    <p className="text-sm text-texte-doux">À lui reverser en décembre</p>
                    <p className="chiffres titre text-xl font-semibold text-cuivre">{formaterMontant(1530)}</p>
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* Trois étapes : une vraie séquence. */}
          <ol className="mt-4 grid overflow-hidden rounded-[24px] border border-bordure bg-surface md:grid-cols-[1fr_1fr_1fr_auto]">
            <Etape n="1" titre="Importe tes biens" texte="Ton fichier Excel, collé en une fois." />
            <Etape n="2" titre="Encaisse, avec preuve" texte="Le moyen, la devise, la quittance." />
            <Etape n="3" titre="Reverse au bailleur" texte="Commission et dépenses déduites." />
            <li className="flex">
              <Link
                href="/inscription"
                className="flex min-h-16 w-full items-center justify-center gap-2 bg-encre px-8 text-[15px] font-semibold text-sur-encre transition-colors hover:bg-encre-2"
              >
                Commencer
              </Link>
            </li>
          </ol>
        </div>
      </section>

      {/* La façade : le cœur de Loyo, en démonstration. */}
      <section id="demo" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
            Chaque bien est une fenêtre. Ton agence, une façade.
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-texte-doux lg:justify-self-end">
            Vert, c&apos;est payé. Rouge, c&apos;est en retard. Le matin, tu ouvres Loyo et tu sais où aller. Touche une
            fenêtre, ou Relancer.
          </p>
        </div>
        <div className="mt-12">
          <EcranMois />
          <p className="mt-4 text-sm text-texte-doux">
            L&apos;écran « Ce mois-ci » avec l&apos;agence d&apos;exemple Mbote Immo. Tu peux la charger dans ton compte.
          </p>
        </div>
      </section>

      {/* Confiance : l'immeuble au crépuscule, et ce que Loyo ne fait jamais. */}
      <section id="securite" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 md:pb-32">
        <div className="relative overflow-hidden rounded-[28px] bg-encre">
          <Image
            src={visuels.crepuscule.src}
            alt=""
            width={visuels.crepuscule.largeur}
            height={visuels.crepuscule.hauteur}
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="aspect-[16/10] w-full object-cover object-[50%_40%] md:aspect-[16/8]"
          />
          <div className="relative -mt-12 px-3 pb-3 md:absolute md:inset-y-6 md:left-6 md:mt-0 md:flex md:w-[26rem] md:items-end md:p-0">
            <div className="ombre-douce rounded-[22px] bg-surface p-6 sm:p-7">
              <h2 className="text-2xl leading-tight font-semibold tracking-[-0.03em] sm:text-3xl">
                Les loyers sont l&apos;argent de tes bailleurs.
              </h2>
              <ul className="mt-5 flex flex-col gap-4 text-[15px] leading-relaxed text-texte-doux">
                <li>
                  <span className="font-semibold text-texte">Loyo ne touche jamais l&apos;argent.</span> Le locataire paie
                  ton agence, comme aujourd&apos;hui. Loyo garde la trace.
                </li>
                <li>
                  <span className="font-semibold text-texte">Chaque geste est signé.</span> Qui a encaissé, modifié ou
                  supprimé, et quand.
                </li>
                <li>
                  <span className="font-semibold text-texte">Ton registre reste à toi.</span> Chaque agence est isolée
                  par la base elle-même, hébergée à Paris. Export Excel quand tu veux.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Tarifs. */}
      <section id="tarifs" className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
              Commence gratuitement. Grandis à {site.plans.pro.prix}&nbsp;$.
            </h2>
            <p className="mt-5 text-lg text-texte-doux">
              Sans engagement, prix en dollars. L&apos;abonnement se règle en M-Pesa, Orange Money, Airtel Money ou par
              carte.
            </p>
          </div>
          <div className="mt-14">
            <GrilleTarifs />
          </div>
        </div>
      </section>

      {/* Questions. */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 md:grid-cols-[1fr_2fr] md:py-32">
        <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em]">Tes questions</h2>
        <Faq />
      </section>

      {/* Fin : une vraie personne à qui écrire. */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 md:pb-32">
        <div className="grid items-center gap-10 rounded-[28px] border border-bordure bg-surface-2/70 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:p-14">
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
              Reprends la main avant que la loi ne l&apos;impose.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-texte-doux">
              Charge l&apos;agence d&apos;exemple pour voir Loyo en deux minutes, puis importe tes biens, même depuis un
              cahier recopié dans Excel.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LienBouton href="/inscription" className="min-h-12 px-6 text-base">
                Créer mon agence gratuitement
              </LienBouton>
              <a
                href={`mailto:${site.contact}?subject=${encodeURIComponent("Loyo, une question")}`}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-bordure-forte bg-surface px-5 text-base font-medium shadow-[0_1px_2px_rgb(13_42_34/0.06)] transition-colors hover:bg-surface-2"
              >
                <IconeCourrier className="size-[18px]" /> Écrire au fondateur
              </a>
            </div>
          </div>
          <figure className="ombre-douce rounded-[22px] border border-bordure bg-surface p-6">
            <blockquote className="text-[17px] leading-relaxed">
              « Une question sur ton portefeuille, ou sur ce que Loyo sait faire ? Écris-moi. Je te réponds moi-même. »
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="titre flex size-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-sur-accent"
              >
                OA
              </span>
              <span>
                <span className="block text-[15px] font-semibold">{site.responsable}</span>
                <span className="block text-[13px] text-texte-doux">Fondateur de Loyo, {site.editeur}</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}

function Repere({ valeur, libelle, accent = false }: { valeur: string; libelle: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-3 text-center sm:p-4 ${accent ? "border-accent/25 bg-accent-doux" : "border-bordure bg-fond"}`}>
      <dt className="sr-only">{libelle}</dt>
      <dd className={`titre chiffres text-base font-semibold tracking-[-0.02em] sm:text-xl ${accent ? "text-accent-texte" : ""}`}>{valeur}</dd>
      <dd className={`mt-1 text-[11px] leading-snug sm:text-xs ${accent ? "text-accent-texte" : "text-texte-doux"}`}>{libelle}</dd>
    </div>
  );
}

function Point({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-doux text-accent-texte">
        <IconeCoche className="size-3" />
      </span>
      <span>{children}</span>
    </li>
  );
}

function Etape({ n, titre, texte }: { n: string; titre: string; texte: string }) {
  return (
    <li className="flex items-center gap-4 border-b border-bordure px-5 py-4 md:border-r md:border-b-0">
      <span className="titre chiffres flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-doux text-sm font-semibold text-accent-texte">
        {n}
      </span>
      <span>
        <span className="block text-[15px] font-semibold">{titre}</span>
        <span className="block text-[13px] text-texte-doux">{texte}</span>
      </span>
    </li>
  );
}
