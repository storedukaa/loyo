import Link from "next/link";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { FacadeDemo } from "@/components/facade-demo";
import { RegistreDemo } from "@/components/registre-demo";
import { BadgeStatut, LienBouton } from "@/components/ui";
import { site } from "@/config/site";
import { formaterMontant } from "@/lib/format";

const comparaison = [
  {
    tache: "Savoir qui a payé",
    avant: "Appeler les locataires un par un, cocher le cahier.",
    apres: "Ouvrir Loyo : les retards sont en haut de la liste.",
  },
  {
    tache: "Relancer un retard",
    avant: "Retrouver le numéro, taper le même message pour la dixième fois.",
    apres: "Un bouton ouvre WhatsApp avec le message déjà écrit.",
  },
  {
    tache: "Noter un paiement",
    avant: "Le cahier le jour même, Excel le soir, si on y pense.",
    apres: "Montant, date, Mobile Money ou espèces. C'est enregistré.",
  },
  {
    tache: "Informer le propriétaire",
    avant: "Une capture d'écran par propriétaire, chaque fin de mois.",
    apres: "Il ouvre son lien quand il veut, depuis Paris ou Montréal.",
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
            Loyo tient le registre des loyers de ton agence. Chaque bien est une fenêtre : verte quand le loyer est réglé,
            rouge quand il est en retard. Tu relances sur WhatsApp en un geste, et chaque propriétaire suit ses biens en ligne.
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

      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <RegistreDemo />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
        <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">Le cahier, Excel et les captures d&apos;écran, en un seul écran.</h2>
        <p className="mt-4 max-w-2xl text-texte-doux">
          Voici où passe le temps d&apos;une agence chaque mois, et ce que Loyo fait à sa place.
        </p>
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
      </section>

      <section className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">Un mois de loyers avec Loyo</h2>
          <ol className="mt-12 flex flex-col">
            <Etape date="Le 1er" titre="Les loyers du mois se créent seuls">
              Pour chaque bail en cours, Loyo crée le loyer du mois avec son montant et sa date limite. Rien à recopier.
            </Etape>
            <Etape date="Le 6" titre="Les retards remontent, tu relances en un geste">
              <p>
                Mariam n&apos;a pas payé la Villa Riviera 3. Tu touches « Relancer » : WhatsApp s&apos;ouvre sur ton téléphone,
                le message est prêt, tu l&apos;envoies depuis ton numéro.
              </p>
              <div className="mt-5 max-w-md rounded-lg rounded-tl-none border border-bordure bg-succes-doux p-4 text-[15px] leading-relaxed">
                Bonjour Mariam, votre loyer de décembre 2026 ({formaterMontant(450000)}) pour Villa Riviera 3 n&apos;est pas
                encore réglé. Merci de nous contacter. Kaya Immo
              </div>
            </Etape>
            <Etape date="Le 12" titre="Fatou verse une partie par Mobile Money">
              Tu notes {formaterMontant(100000)} sur {formaterMontant(180000)}. Le loyer passe en « Partiel » et le reste dû
              se calcule tout seul.
            </Etape>
            <Etape date="Le 30" titre="Mme Diabaté, à Paris, ouvre son rapport" dernier>
              <p>
                Elle a reçu son lien une seule fois sur WhatsApp. Elle y voit ses biens, et seulement les siens, avec le
                statut de chaque loyer. Sans compte, sans t&apos;appeler.
              </p>
              <div className="mt-5 max-w-md rounded-lg border border-bordure bg-fond p-4">
                <p className="text-sm text-texte-doux">Rapport de décembre 2026</p>
                <p className="titre mt-0.5 text-lg font-semibold">Aminata Diabaté</p>
                <ul className="mt-3 divide-y divide-bordure text-[15px]">
                  <li className="flex items-center justify-between gap-3 py-2">
                    Villa Riviera 3 <BadgeStatut statut="en_retard" />
                  </li>
                  <li className="flex items-center justify-between gap-3 py-2">
                    Bureau rue du Commerce <BadgeStatut statut="payee" />
                  </li>
                  <li className="flex items-center justify-between gap-3 py-2">
                    Studio Danga <BadgeStatut statut="libre" />
                  </li>
                </ul>
              </div>
            </Etape>
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28" id="tarifs">
        <h2 className="max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl">Un prix fixe en dollars, sans engagement</h2>
        <p className="mt-4 max-w-2xl text-texte-doux">
          Commence avec {site.plans.gratuit.limiteBiens} biens gratuitement. Passe au plan {site.plans.pro.nom} quand tout ton
          portefeuille y est.
        </p>
        <div className="mt-10">
          <GrilleTarifs />
        </div>
      </section>

      <section className="border-t border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-[1fr_2fr] md:py-28">
          <div>
            <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">Questions franches</h2>
            <p className="mt-4 text-texte-doux">Sur tes données, WhatsApp, et ce que Loyo ne fait pas encore.</p>
          </div>
          <Faq />
        </div>
      </section>

      <section className="bg-accent text-sur-accent">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl leading-tight font-semibold">Essaie avec l&apos;agence Kaya Immo</h2>
            <p className="mt-3 opacity-90">
              Crée ton compte, puis charge l&apos;exemple : 8 biens, 7 locataires, des loyers payés et en retard. En deux
              minutes, tu sais si Loyo est fait pour toi.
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
