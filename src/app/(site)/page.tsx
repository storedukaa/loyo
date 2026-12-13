import Image from "next/image";
import Link from "next/link";
import { FacadeDemo } from "@/components/facade-demo";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { RegistreDemo } from "@/components/registre-demo";
import { BadgeStatut, LienBouton } from "@/components/ui";
import { site } from "@/config/site";
import { visuels } from "@/config/visuels";
import { VideoFacade } from "@/components/video-facade";
import { formaterMontant } from "@/lib/format";

const comparaison = [
  {
    tache: "Savoir qui a payé",
    avant: "Appeler les locataires un par un, feuilleter le cahier.",
    apres: "Ouvrir Loyo : les fenêtres rouges sont les retards.",
  },
  {
    tache: "Relancer un retard",
    avant: "Retrouver le numéro, taper le même message pour la dixième fois.",
    apres: "Un bouton ouvre WhatsApp avec le message déjà écrit.",
  },
  {
    tache: "Noter un paiement",
    avant: "Des billets comptés au bureau, un reçu à la main, parfois rien.",
    apres: "Montant, devise, M-Pesa, Orange Money, Airtel Money ou virement. Un reçu part au locataire sur WhatsApp.",
  },
  {
    tache: "Suivre la garantie",
    avant: "Un montant qu'on retrouve mal le jour de la sortie.",
    apres: "Chaque garantie notée avec sa date, son nombre de mois et sa restitution.",
  },
  {
    tache: "Informer le bailleur",
    avant: "Des appels depuis Bruxelles ou Johannesburg, des captures d'écran.",
    apres: "Il ouvre son lien quand il veut et voit l'état de chaque bien.",
  },
  {
    tache: "Reverser au bailleur",
    avant: "Un calcul à la main : loyers, commission, gardien, groupe, réparations.",
    apres: "Commission et charges déduites, le montant à reverser est prêt, devise par devise.",
  },
  {
    tache: "Remettre une quittance",
    avant: "Un carnet à souches, quand il en reste.",
    apres: "Une quittance numérotée, envoyée sur WhatsApp, imprimable en PDF.",
  },
];

export default function Accueil() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 pt-12 pb-16 sm:px-6 md:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        <div>
          <h1 className="text-[40px] leading-[1.04] font-semibold sm:text-6xl">
            Le 6 du mois, à 8&nbsp;heures, tu sais qui n&apos;a pas payé.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-texte-doux">
            Loyo tient le registre des loyers des agences de Kinshasa, Lubumbashi et Kolwezi. Chaque bien est une fenêtre :
            verte quand le loyer est réglé, rouge quand il est en retard. En dollars ou en francs congolais, chaque paiement
            et chaque garantie laisse une trace que ton bailleur peut lire.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LienBouton href="/inscription">Créer le compte de mon agence</LienBouton>
            <LienBouton href="/tarifs" variante="secondaire">
              Voir les tarifs
            </LienBouton>
          </div>
          <p className="mt-4 text-sm text-texte-doux">
            Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens, sans carte bancaire.
          </p>
        </div>
        <div>
          <FacadeDemo />
          <p className="mt-4 text-center text-sm text-texte-doux lg:text-left">Touche une fenêtre pour voir le loyer du bien.</p>
        </div>
      </section>

      <figure className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <VideoFacade />
        <figcaption className="mt-3 max-w-2xl text-sm text-texte-doux">
          Dans Loyo, chaque appartement de l&apos;immeuble est une fenêtre, et sa couleur dit où en est son loyer.
        </figcaption>
      </figure>

      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <RegistreDemo />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
          <div>
            <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">Le marché locatif congolais change en 2027. Ton agence est prête.</h2>
            <p className="mt-4 text-texte-doux">
              Les bailleurs choisiront les agences qui encaissent proprement et rendent des comptes. Loyo te donne cette trace
              dès aujourd&apos;hui.
            </p>
          </div>
          <ol className="divide-y divide-bordure border-y border-bordure">
            <Fait date="9 avril 2027" titre="Fin des paiements en dollars cash">
              La Banque centrale du Congo interdit les paiements de biens et services en espèces en devises. Les loyers en
              dollars passeront par le mobile money, le virement ou la carte. Loyo note chaque moyen et te prévient si un
              encaissement en dollars cash arrive après cette date.
            </Fait>
            <Fait date="Loi en vigueur" titre="Garantie locative : 3 mois pour un logement">
              La loi sur les baux fixe la garantie à 3 mois de loyer pour un logement et 6 mois pour un local commercial. Loyo
              enregistre chaque garantie, calcule son nombre de mois et garde la date de restitution.
            </Fait>
            <Fait date="Au Sénat" titre="Une nouvelle loi sur les baux">
              Adoptée par l&apos;Assemblée nationale en juin 2026, elle prévoit des loyers en francs congolais, un registre
              national des baux et l&apos;agrément des agences. Avec Loyo, tes baux sont déjà numérisés, en USD comme en CDF.
            </Fait>
          </ol>
        </div>
      </section>

      <section className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">Le cahier, Excel et les captures d&apos;écran, en un seul écran.</h2>
          <p className="mt-4 max-w-2xl text-texte-doux">Voici où passe le temps d&apos;une agence chaque mois, et ce que Loyo fait à sa place.</p>
          <div className="mt-10 overflow-hidden rounded-lg border border-bordure bg-surface">
            <table className="w-full text-left text-[15px]">
              <thead className="hidden border-b border-bordure bg-surface-2 text-sm text-texte-doux md:table-header-group">
                <tr>
                  <th className="w-1/4 px-6 py-3 font-medium">Tâche</th>
                  <th className="px-6 py-3 font-medium">Sans Loyo</th>
                  <th className="px-6 py-3 font-medium">Avec Loyo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {comparaison.map((c) => (
                  <tr key={c.tache} className="block px-4 py-5 md:table-row md:p-0">
                    <th scope="row" className="block font-semibold md:table-cell md:px-6 md:py-5 md:align-top">
                      {c.tache}
                    </th>
                    <td className="mt-2 block text-texte-doux md:table-cell md:px-6 md:py-5 md:align-top">
                      <span className="font-medium text-texte md:hidden">Sans Loyo : </span>
                      {c.avant}
                    </td>
                    <td className="mt-2 block md:table-cell md:px-6 md:py-5 md:align-top">
                      <span className="font-medium md:hidden">Avec Loyo : </span>
                      {c.apres}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">Un mois de loyers avec Loyo</h2>
        <ol className="mt-12 flex flex-col">
          <Etape date="Le 1er" titre="Les loyers du mois se créent seuls">
            Pour chaque bail en cours, Loyo crée le loyer du mois avec son montant, sa devise et sa date limite. Rien à recopier.
          </Etape>
          <Etape date="Le 6" titre="Les retards remontent, tu relances en un geste">
            <p>
              Grâce n&apos;a pas payé la Villa Ma Campagne. Tu touches « Relancer » : WhatsApp s&apos;ouvre sur ton téléphone,
              le message est prêt, tu l&apos;envoies depuis ton numéro.
            </p>
            <div className="mt-5 max-w-md rounded-lg rounded-tl-none border border-bordure bg-succes-doux p-4 text-[15px] leading-relaxed">
              Bonjour Grâce, votre loyer de décembre 2026 ({formaterMontant(1500)}) pour Villa Ma Campagne n&apos;est pas encore
              réglé. Merci de nous contacter. Mbote Immo
            </div>
          </Etape>
          <Etape date="Le 12" titre="Divine verse une partie par Orange Money">
            Tu notes {formaterMontant(250)} sur {formaterMontant(400)}. Le loyer passe en « Partiel », le reste dû se calcule
            tout seul et Divine reçoit son reçu sur WhatsApp.
          </Etape>
          <Etape date="Le 30" titre="M. Mukendi, à Bruxelles, ouvre son rapport" dernier>
            <p>
              Il a reçu son lien une seule fois sur WhatsApp. Il y voit ses biens, et seulement les siens, avec le statut de
              chaque loyer. Sans compte, sans t&apos;appeler.
            </p>
            <div className="mt-5 max-w-md rounded-lg border border-bordure bg-surface p-4">
              <p className="text-sm text-texte-doux">Rapport de décembre 2026</p>
              <p className="titre mt-0.5 text-lg font-semibold">Jean-Pierre Mukendi</p>
              <ul className="mt-3 divide-y divide-bordure text-[15px]">
                <li className="flex items-center justify-between gap-3 py-2">
                  Résidence du Fleuve, appt 3B <BadgeStatut statut="payee" />
                </li>
                <li className="flex items-center justify-between gap-3 py-2">
                  Bureau boulevard du 30 Juin <BadgeStatut statut="payee" />
                </li>
                <li className="flex items-center justify-between gap-3 py-2">
                  Studio Bandal <BadgeStatut statut="libre" />
                </li>
              </ul>
            </div>
          </Etape>
        </ol>
      </section>

      {visuels.gerante && visuels.proprietaire ? (
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28">
          <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">
            À Kinshasa ou à Paris, les mêmes chiffres.
          </h2>
          <p className="mt-4 max-w-2xl text-texte-doux">
            Beaucoup de bailleurs vivent à Bruxelles, Paris ou Johannesburg. Ils confient leurs biens à l&apos;agence qui leur
            montre tout, sans qu&apos;ils aient à appeler.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <figure>
              <Image
                src={visuels.gerante.src}
                alt={visuels.gerante.alt}
                width={visuels.gerante.largeur}
                height={visuels.gerante.hauteur}
                sizes="(min-width: 1152px) 550px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/5] w-full rounded-xl object-cover"
              />
              <figcaption className="mt-3 text-[15px]">
                <span className="font-semibold">L&apos;agence</span> encaisse, note le moyen de paiement et envoie la quittance
                numérotée sur WhatsApp.
              </figcaption>
            </figure>
            <figure>
              <Image
                src={visuels.proprietaire.src}
                alt={visuels.proprietaire.alt}
                width={visuels.proprietaire.largeur}
                height={visuels.proprietaire.hauteur}
                sizes="(min-width: 1152px) 550px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/5] w-full rounded-xl object-cover"
              />
              <figcaption className="mt-3 text-[15px]">
                <span className="font-semibold">Le bailleur</span> ouvre son lien : loyers réglés, retards, charges et montant à
                lui reverser.
              </figcaption>
            </figure>
          </div>
        </section>
      ) : null}

      <section className="border-y border-bordure bg-surface" id="tarifs">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">Un prix fixe en dollars, sans engagement</h2>
          <p className="mt-4 max-w-2xl text-texte-doux">
            Commence avec {site.plans.gratuit.limiteBiens} biens gratuitement. Passe au plan {site.plans.pro.nom} quand tout ton
            portefeuille y est. Paiement par M-Pesa, Orange Money, Airtel Money ou carte.
          </p>
          <div className="mt-10">
            <GrilleTarifs />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-[1fr_2fr] md:py-28">
        <div>
          <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">Questions franches</h2>
          <p className="mt-4 text-texte-doux">Sur tes données, l&apos;argent, WhatsApp, et ce que Loyo ne fait pas encore.</p>
        </div>
        <Faq />
      </section>

      <section className="bg-accent text-sur-accent">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl leading-tight font-semibold">Essaie avec l&apos;agence Mbote Immo</h2>
            <p className="mt-3 opacity-90">
              Crée ton compte, puis charge l&apos;exemple : une agence de Kinshasa avec 8 biens, des loyers en dollars et en
              francs congolais, payés, partiels et en retard. En deux minutes, tu sais si Loyo est fait pour toi.
            </p>
          </div>
          <Link
            href="/inscription"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-surface px-5 text-[15px] font-medium text-accent-texte hover:bg-accent-doux"
          >
            Créer mon compte gratuit
          </Link>
        </div>
      </section>
    </>
  );
}

function Fait({ date, titre, children }: { date: string; titre: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-2 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
      <p className="titre text-base font-semibold text-accent-texte">{date}</p>
      <div>
        <h3 className="text-lg font-semibold">{titre}</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-texte-doux">{children}</p>
      </div>
    </li>
  );
}

function Etape({
  date,
  titre,
  children,
  dernier,
}: {
  date: string;
  titre: string;
  children: React.ReactNode;
  dernier?: boolean;
}) {
  return (
    <li className="grid grid-cols-[4.5rem_1fr] gap-x-4 sm:grid-cols-[7rem_1fr] sm:gap-x-8">
      <p className="titre pt-0.5 text-lg font-semibold text-accent-texte">{date}</p>
      <div className={`relative border-l border-bordure-forte pl-6 ${dernier ? "" : "pb-12"}`}>
        <span className="absolute top-2 -left-[5px] size-2.5 rounded-full bg-accent" aria-hidden="true" />
        <h3 className="text-xl font-semibold">{titre}</h3>
        <div className="mt-2 max-w-xl text-[15px] leading-relaxed text-texte-doux">{children}</div>
      </div>
    </li>
  );
}
