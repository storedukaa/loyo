import Image from "next/image";
import { FacadeDemo } from "@/components/facade-demo";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { IconeWhatsApp } from "@/components/icones";
import { RegistreDemo } from "@/components/registre-demo";
import { BadgeStatut, LienBouton } from "@/components/ui";
import { Video } from "@/components/video";
import { site } from "@/config/site";
import { clips, visuels } from "@/config/visuels";
import { formaterMontant } from "@/lib/format";

const moyens = ["M-Pesa", "Orange Money", "Airtel Money", "Virement", "Dollars cash", "Francs congolais"];

const comparaison = [
  ["Savoir qui a payé", "Appeler les locataires un par un, feuilleter le cahier.", "Ouvrir Loyo : les retards sont en rouge."],
  ["Relancer un retard", "Retrouver le numéro, retaper le même message.", "Un bouton ouvre WhatsApp, le message est déjà écrit."],
  ["Remettre une quittance", "Un carnet à souches, quand il en reste.", "Une quittance numérotée, envoyée sur WhatsApp."],
  ["Suivre la garantie", "Un montant qu'on retrouve mal le jour de la sortie.", "Montant, date, retenue et motif, gardés pour toujours."],
  ["Reverser au bailleur", "Un calcul à la main : loyers, commission, gardien, groupe.", "Commission et charges déduites, le montant est prêt."],
  ["Rendre des comptes", "Des appels depuis Bruxelles, des captures d'écran.", "Le bailleur ouvre son lien quand il veut."],
] as const;

export default function Accueil() {
  return (
    <>
      {/* ── Ouverture ── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 md:pt-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16 lg:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-bordure bg-surface px-3 py-1 text-[13px] text-texte-doux">
              <span className="size-1.5 rounded-full bg-cuivre-vif" aria-hidden="true" />
              Pour les agences de Kinshasa, Lubumbashi et Kolwezi
            </p>
            <h1 className="mt-6 text-[42px] leading-[1.02] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-[68px]">
              Chaque loyer encaissé, prouvé à ton bailleur.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-texte-doux">
              Loyo est le registre des loyers de ton agence. Tu encaisses en dollars ou en francs congolais, la quittance part sur
              WhatsApp, et chaque bailleur suit ses biens depuis un simple lien, même depuis Bruxelles.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LienBouton href="/inscription" className="min-h-12 px-5 text-base">
                Créer mon agence gratuitement
              </LienBouton>
              <LienBouton href="/#produit" variante="secondaire" className="min-h-12 px-5 text-base">
                Voir le produit
              </LienBouton>
            </div>
            <p className="mt-5 text-sm text-texte-doux">
              Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens, sans carte bancaire. Ton fichier Excel s&apos;importe en une
              fois.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            <div className="overflow-hidden rounded-[28px] border border-bordure-forte bg-texte shadow-[0_30px_60px_-30px_rgb(16_25_21/0.45)]">
              <Video {...clips.facade} className="aspect-[4/5] w-full object-cover lg:aspect-[9/14]" />
            </div>
            <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-bordure bg-surface/95 p-4 shadow-[0_18px_40px_-18px_rgb(16_25_21/0.35)] backdrop-blur sm:left-auto sm:-right-6 sm:w-72 lg:-left-10 lg:right-auto">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] text-texte-doux">Quittance n° 00128</p>
                <BadgeStatut statut="payee" />
              </div>
              <p className="mt-1 font-semibold">Héritier Kalala</p>
              <p className="text-sm text-texte-doux">Résidence du Fleuve, appt 3B</p>
              <div className="mt-3 flex items-end justify-between gap-3 border-t border-bordure pt-3">
                <p className="chiffres titre text-2xl font-semibold">{formaterMontant(650)}</p>
                <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent-texte">
                  <IconeWhatsApp className="size-4" /> Envoyée
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-y border-bordure bg-surface">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:px-6 md:flex-row md:items-center md:gap-8">
            <p className="shrink-0 text-sm text-texte-doux">Loyo suit les loyers comme Kinshasa les paie :</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
              {moyens.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Le problème ── */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="overflow-hidden rounded-[24px] bg-texte">
            <Video {...clips.billets} boucle className="aspect-[4/5] w-full object-cover" />
          </div>
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              Aujourd&apos;hui, la confiance tient dans un cahier.
            </h2>
            <div className="mt-6 flex max-w-xl flex-col gap-4 text-lg leading-relaxed text-texte-doux">
              <p>Des billets comptés au comptoir. Un reçu écrit à la main, quand il reste des souches.</p>
              <p>
                Un bailleur à Bruxelles qui appelle pour savoir si son loyer est rentré. Une garantie que personne ne retrouve le
                jour de la sortie.
              </p>
              <p className="text-texte">
                Les bailleurs restent avec l&apos;agence qui leur rend des comptes clairs. Loyo te donne ces comptes, chaque mois,
                sans effort.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-24 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div>
            <h3 className="text-2xl leading-tight font-semibold tracking-[-0.02em] sm:text-3xl">Et les règles changent.</h3>
            <p className="mt-3 text-texte-doux">Les agences qui ont déjà une trace propre prendront de l&apos;avance.</p>
          </div>
          <ol className="divide-y divide-bordure border-y border-bordure">
            <Fait date="9 avril 2027" titre="Fin des paiements en dollars cash">
              La Banque centrale du Congo interdit les paiements de biens et services en espèces en devises. Les loyers en dollars
              passeront par le mobile money, le virement ou la carte. Loyo note chaque moyen de paiement.
            </Fait>
            <Fait date="Loi en vigueur" titre="Garantie : 3 mois pour un logement">
              La loi sur les baux fixe la garantie à 3 mois de loyer pour un logement et 6 mois pour un local commercial. Loyo
              enregistre chaque garantie et sa restitution.
            </Fait>
            <Fait date="Au Sénat" titre="Une nouvelle loi sur les baux">
              Adoptée par l&apos;Assemblée nationale en juin 2026, elle prévoit des loyers en francs congolais, un registre national
              des baux et l&apos;agrément des agences. Avec Loyo, tes baux sont déjà numérisés.
            </Fait>
          </ol>
        </div>
      </section>

      {/* ── Le produit ── */}
      <section id="produit" className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
                Ton portefeuille, d&apos;un seul regard.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-texte-doux">
                Chaque bien est une fenêtre. Verte, le loyer est réglé. Ambre, il est partiel. Rouge, il est en retard. Le 6 du
                mois à 8 heures, tu sais qui relancer.
              </p>
              <p className="mt-6 text-sm text-texte-doux">Touche une fenêtre pour voir le loyer du bien.</p>
            </div>
            <FacadeDemo />
          </div>

          <div className="mt-20">
            <RegistreDemo />
          </div>

          <ul className="mt-20 grid gap-10 border-t border-bordure pt-12 md:grid-cols-3 md:gap-12">
            <Pilier titre="Encaisser" texte="Montant, devise, M-Pesa, Orange Money, Airtel Money, virement ou espèces. Avec le taux du jour si le locataire paie en francs.">
              La quittance numérotée part sur WhatsApp en une touche.
            </Pilier>
            <Pilier titre="Relancer" texte="Les retards et les arriérés des mois passés remontent seuls, avec ce qui reste dû.">
              Un bouton ouvre WhatsApp, le message poli est déjà écrit.
            </Pilier>
            <Pilier titre="Reverser" texte="Commission de l'agence et charges payées pour le bien (gardien, groupe, SNEL, réparations) sont déduites.">
              Le montant à reverser est prêt, devise par devise.
            </Pilier>
          </ul>
        </div>
      </section>

      {/* ── Les bailleurs ── */}
      <section id="bailleurs" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div className="max-w-2xl">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
            À Kinshasa ou à Paris, les mêmes chiffres.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-texte-doux">
            Beaucoup de bailleurs vivent à Bruxelles, Paris ou Johannesburg. Avec Loyo, chacun reçoit un lien secret. Il y voit
            ses biens, et seulement les siens : loyers réglés, retards, charges et montant à lui reverser. Sans compte, sans
            t&apos;appeler.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <figure className="flex flex-col">
            <Image
              src={visuels.gerante.src}
              alt={visuels.gerante.alt}
              width={visuels.gerante.largeur}
              height={visuels.gerante.hauteur}
              sizes="(min-width: 1152px) 550px, (min-width: 768px) 50vw, 100vw"
              className="aspect-[4/5] w-full rounded-[24px] object-cover"
            />
            <figcaption className="mt-4 text-[15px] leading-relaxed text-texte-doux">
              <span className="font-semibold text-texte">À l&apos;agence,</span> tu encaisses et tu envoies la quittance.
            </figcaption>
          </figure>
          <figure className="flex flex-col">
            <div className="relative overflow-hidden rounded-[24px] bg-texte">
              <Video {...clips.bailleur} className="aspect-[4/5] w-full object-cover" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-bordure bg-surface/95 p-4 backdrop-blur sm:inset-x-6 sm:bottom-6">
                <p className="text-[13px] text-texte-doux">Rapport de décembre 2026</p>
                <p className="titre mt-0.5 font-semibold">Jean-Pierre Mukendi</p>
                <ul className="mt-2 divide-y divide-bordure text-sm">
                  <li className="flex items-center justify-between gap-3 py-1.5">
                    Résidence du Fleuve, 3B <BadgeStatut statut="payee" />
                  </li>
                  <li className="flex items-center justify-between gap-3 py-1.5">
                    Bureau du 30 Juin <BadgeStatut statut="payee" />
                  </li>
                </ul>
                <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-bordure pt-2">
                  <p className="text-sm text-texte-doux">À vous reverser</p>
                  <p className="chiffres titre text-lg font-semibold">{formaterMontant(1530)}</p>
                </div>
              </div>
            </div>
            <figcaption className="mt-4 text-[15px] leading-relaxed text-texte-doux">
              <span className="font-semibold text-texte">À Paris,</span> le bailleur ouvre son lien et voit tout, à jour.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ── Avant, après ── */}
      <section className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <h2 className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
            Le cahier, Excel et les captures d&apos;écran, remplacés.
          </h2>
          <div className="mt-12 overflow-hidden rounded-2xl border border-bordure">
            <table className="w-full text-left text-[15px]">
              <thead className="hidden bg-surface-2 text-sm text-texte-doux md:table-header-group">
                <tr>
                  <th scope="col" className="w-1/4 px-6 py-3 font-medium">
                    La tâche
                  </th>
                  <th scope="col" className="px-6 py-3 font-medium">
                    Sans Loyo
                  </th>
                  <th scope="col" className="px-6 py-3 font-medium text-accent-texte">
                    Avec Loyo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {comparaison.map(([tache, avant, apres]) => (
                  <tr key={tache} className="grid gap-1 px-5 py-5 md:table-row md:p-0">
                    <th scope="row" className="font-semibold md:px-6 md:py-5">
                      {tache}
                    </th>
                    <td className="text-texte-doux line-through decoration-bordure-forte md:px-6 md:py-5 md:no-underline">
                      <span className="sr-only">Sans Loyo : </span>
                      {avant}
                    </td>
                    <td className="md:px-6 md:py-5">
                      <span className="sr-only">Avec Loyo : </span>
                      {apres}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Sécurité ── */}
      <section id="securite" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">Ton registre est à toi.</h2>
            <p className="mt-6 text-lg leading-relaxed text-texte-doux">
              Les loyers sont l&apos;argent de tes bailleurs. Loyo est construit pour ne jamais trahir cette confiance.
            </p>
          </div>
          <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            <Garantie titre="Chaque agence est isolée">
              La base de données elle-même refuse qu&apos;une agence lise ou modifie les données d&apos;une autre.
            </Garantie>
            <Garantie titre="Loyo ne touche pas l'argent">
              L&apos;argent va du locataire à l&apos;agence, comme aujourd&apos;hui. Loyo garde seulement la trace.
            </Garantie>
            <Garantie titre="Chaque geste est signé">
              Le journal montre qui a encaissé, modifié ou supprimé quoi, et quand. Un agent ne peut rien supprimer.
            </Garantie>
            <Garantie titre="Hébergé en Europe">
              Tes données sont chez Supabase, à Paris, chiffrées en transit. Tu peux tout exporter quand tu veux.
            </Garantie>
          </dl>
        </div>
      </section>

      {/* ── Tarifs ── */}
      <section className="border-y border-bordure bg-surface" id="tarifs">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <h2 className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
            Un prix fixe en dollars. Sans engagement.
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-texte-doux">
            Commence gratuitement avec {site.plans.gratuit.limiteBiens} biens. Passe au plan {site.plans.pro.nom} quand tout ton
            portefeuille y est. Paiement par M-Pesa, Orange Money, Airtel Money ou carte.
          </p>
          <div className="mt-12">
            <GrilleTarifs />
          </div>
        </div>
      </section>

      {/* ── Questions ── */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 md:grid-cols-[1fr_2fr] md:py-32">
        <div>
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em]">Questions franches</h2>
          <p className="mt-4 text-texte-doux">
            Une autre question ?{" "}
            <a href={`mailto:${site.contact}`} className="font-medium text-accent-texte underline-offset-4 hover:underline">
              Écris-nous
            </a>
            .
          </p>
        </div>
        <Faq />
      </section>

      {/* ── Dernier appel ── */}
      <section className="px-4 pb-24 sm:px-6 md:pb-32">
        <div className="mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[28px] bg-accent px-6 py-14 text-sur-accent sm:px-12 md:grid-cols-[1.4fr_1fr] md:py-16">
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              Essaie avec l&apos;agence Mbote Immo.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-sur-accent/85">
              Crée ton compte et charge l&apos;exemple : une agence de Kinshasa, 8 biens, des loyers en dollars et en francs,
              payés, partiels et en retard. En deux minutes, tu sais si Loyo est fait pour toi.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <a
              href="/inscription"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-surface px-6 text-base font-medium text-accent-texte shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-colors hover:bg-accent-doux"
            >
              Créer mon agence gratuitement
            </a>
            <p className="text-sm text-sur-accent/80">Sans carte bancaire.</p>
          </div>
        </div>
      </section>
    </>
  );
}

function Fait({ date, titre, children }: { date: string; titre: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-2 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
      <p className="titre text-base font-semibold text-cuivre">{date}</p>
      <div>
        <h4 className="text-lg font-semibold">{titre}</h4>
        <p className="mt-1.5 text-[15px] leading-relaxed text-texte-doux">{children}</p>
      </div>
    </li>
  );
}

function Pilier({ titre, texte, children }: { titre: string; texte: string; children: React.ReactNode }) {
  return (
    <li>
      <h3 className="text-xl font-semibold tracking-[-0.02em]">{titre}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-texte-doux">{texte}</p>
      <p className="mt-3 text-[15px] leading-relaxed font-medium">{children}</p>
    </li>
  );
}

function Garantie({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-bordure-forte pt-5">
      <dt className="text-lg font-semibold">{titre}</dt>
      <dd className="mt-2 text-[15px] leading-relaxed text-texte-doux">{children}</dd>
    </div>
  );
}
