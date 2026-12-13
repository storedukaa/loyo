import { EcranMois } from "@/components/ecran-mois";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { IconeWhatsApp } from "@/components/icones";
import { BadgeStatut, LienBouton } from "@/components/ui";
import { Video } from "@/components/video";
import { site } from "@/config/site";
import { clips } from "@/config/visuels";
import { formaterMontant } from "@/lib/format";

export default function Accueil() {
  return (
    <>
      {/* Ouverture : le titre, puis le vrai écran de Loyo. */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-6 md:pt-20 md:pb-28">
        <div className="max-w-3xl">
          <h1 className="text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-[72px]">
            Chaque loyer encaissé, prouvé à ton bailleur.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-texte-doux sm:text-xl">
            Loyo tient le registre des loyers des agences de Kinshasa,
            Lubumbashi et Kolwezi. En dollars ou en francs, payés au comptoir ou
            par M-Pesa, avec une quittance sur WhatsApp et un rapport que le
            bailleur ouvre depuis Bruxelles.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <LienBouton href="/inscription" className="min-h-12 px-6 text-base">
              Créer mon agence gratuitement
            </LienBouton>
            <p className="text-sm text-texte-doux">
              Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens, sans
              carte bancaire.
            </p>
          </div>
        </div>

        <div className="mt-14 md:mt-20">
          <EcranMois />
          <p className="mt-4 text-sm text-texte-doux">
            L&apos;écran « Ce mois-ci » de Loyo, avec l&apos;agence
            d&apos;exemple Mbote Immo. Touche une fenêtre, ou Relancer.
          </p>
        </div>
      </section>

      {/* Le problème, et pourquoi maintenant. */}
      <section className="border-y border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl gap-14 px-4 py-24 sm:px-6 md:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              Aujourd&apos;hui, la confiance tient dans un cahier.
            </h2>
            <div className="mt-7 flex max-w-xl flex-col gap-4 text-lg leading-relaxed text-texte-doux">
              <p>
                Les billets se comptent au comptoir, le reçu s&apos;écrit à la
                main tant qu&apos;il reste des souches. En fin de mois, il faut
                refaire le calcul : loyers encaissés, moins la commission, moins
                le gardien, moins la facture SNEL avancée pour le bailleur.
              </p>
              <p>
                Pendant ce temps, le bailleur appelle de Bruxelles pour savoir
                si l&apos;appartement 5A a payé. Et le jour où un locataire
                part, personne ne retrouve vraiment combien de garantie il avait
                versé.
              </p>
              <p className="text-texte">
                Un bailleur reste avec l&apos;agence qui lui rend des comptes
                clairs. Loyo te les donne.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold tracking-[-0.02em]">
              Et les règles changent
            </h3>
            <ol className="mt-5 divide-y divide-bordure border-y border-bordure">
              <Fait
                date="9 avril 2027"
                titre="Fin des paiements en dollars cash"
              >
                La Banque centrale du Congo interdit les paiements en espèces en
                devises. Les loyers en dollars passeront par le mobile money, le
                virement ou la carte. Loyo note le moyen de chaque paiement.
              </Fait>
              <Fait date="Déjà en vigueur" titre="Garantie plafonnée à 3 mois">
                Trois mois de loyer pour un logement, six pour un local
                commercial. Loyo garde le montant versé, la retenue et la date
                de restitution.
              </Fait>
              <Fait date="Au Sénat" titre="Une nouvelle loi sur les baux">
                Adoptée par l&apos;Assemblée nationale en juin 2026 : loyers en
                francs congolais, registre national des baux, agrément des
                agences. Avec Loyo, tes baux sont déjà en ordre.
              </Fait>
            </ol>
          </div>
        </div>
      </section>

      {/* Un mois d'agence : une vraie séquence, donc numérotée par dates. */}
      <section
        id="produit"
        className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32"
      >
        <h2 className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
          Un mois d&apos;agence, avec Loyo.
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-texte-doux">
          Pas de formation, pas de paramétrage. Tu importes ton fichier Excel
          une fois, et chaque mois suit le même rythme.
        </p>

        <ol className="mt-16 flex flex-col">
          <Etape
            date="Le 1er"
            titre="Les loyers du mois sont attendus"
            apercu={
              <Apercu>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="text-sm text-texte-doux">
                    Décembre 2026, 11 loyers attendus
                  </p>
                  <p className="chiffres titre text-lg font-semibold">
                    {formaterMontant(9450)} + {formaterMontant(850000, "CDF")}
                  </p>
                </div>
              </Apercu>
            }
          >
            <p>
              Loyo crée les échéances de chaque bail, au bon montant et dans la
              bonne devise. Rien à recopier d&apos;un mois à l&apos;autre.
            </p>
          </Etape>

          <Etape
            date="Le 5"
            titre="Les retards remontent, la relance est écrite"
            apercu={
              <Apercu>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-succes-doux text-succes">
                    <IconeWhatsApp className="size-4" />
                  </span>
                  <p className="text-[15px] leading-relaxed">
                    Bonjour Grâce, votre loyer de décembre 2026 (
                    <span className="chiffres font-semibold">
                      {formaterMontant(900)}
                    </span>
                    ) pour l&apos;appartement 5A n&apos;est pas encore réglé.
                    Merci de nous contacter. Mbote Immo
                  </p>
                </div>
              </Apercu>
            }
          >
            <p>
              Ce qui n&apos;est pas réglé passe en rouge, avec les arriérés des
              mois précédents. Un bouton ouvre WhatsApp avec le message prêt, au
              bon numéro.
            </p>
          </Etape>

          <Etape
            date="Au paiement"
            titre="La quittance part tout de suite"
            apercu={
              <Apercu>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-texte-doux">Quittance n° 00128</p>
                  <BadgeStatut statut="payee" />
                </div>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                  <p className="font-semibold">Héritier Kalala, appt 6A</p>
                  <p className="chiffres titre text-lg font-semibold">
                    {formaterMontant(650)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-texte-doux">
                  Payé par M-Pesa le 3 décembre 2026
                </p>
              </Apercu>
            }
          >
            <p>
              Tu notes le montant, la devise et le moyen : espèces, M-Pesa,
              Orange Money, Airtel Money ou virement. Si le locataire paie en
              francs un loyer en dollars, tu notes le taux du jour. La quittance
              numérotée part sur WhatsApp.
            </p>
          </Etape>

          <Etape
            date="Le 30"
            titre="Le reversement est déjà calculé"
            derniere
            apercu={
              <Apercu>
                <p className="text-sm text-texte-doux">
                  Jean-Pierre Mukendi, décembre 2026
                </p>
                <dl className="mt-3 flex flex-col gap-1.5 text-[15px]">
                  <Calcul
                    libelle="Loyers encaissés"
                    montant={formaterMontant(1850)}
                  />
                  <Calcul
                    libelle="Commission de l'agence, 10 %"
                    montant={`−${formaterMontant(185)}`}
                  />
                  <Calcul
                    libelle="Gardien, décembre"
                    montant={`−${formaterMontant(135)}`}
                  />
                </dl>
                <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-bordure pt-3">
                  <p className="font-semibold">À reverser</p>
                  <p className="chiffres titre text-2xl font-semibold text-cuivre">
                    {formaterMontant(1530)}
                  </p>
                </div>
              </Apercu>
            }
          >
            <p>
              Pour chaque bailleur, Loyo retire ta commission et les dépenses
              payées pour ses biens. Le montant à reverser est prêt, devise par
              devise.
            </p>
          </Etape>
        </ol>
      </section>

      {/* Les bailleurs. */}
      <section id="bailleurs" className="border-y border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 md:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
          <div className="overflow-hidden rounded-[24px] bg-texte">
            <Video
              {...clips.bailleur}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              À Kinshasa ou à Paris, les mêmes chiffres.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-texte-doux">
              Beaucoup de bailleurs vivent à l&apos;étranger. Chacun reçoit de
              ton agence un lien personnel. Il y voit ses biens et seulement les
              siens : qui a payé, qui est en retard, les dépenses, et ce que tu
              vas lui reverser. Il n&apos;a pas de compte à créer, et il
              n&apos;a plus besoin d&apos;appeler.
            </p>
            <div className="mt-8 rounded-2xl border border-bordure bg-fond p-5">
              <p className="text-sm text-texte-doux">
                Rapport de décembre 2026
              </p>
              <ul className="mt-2 divide-y divide-bordure text-[15px]">
                <li className="flex items-center justify-between gap-3 py-2.5">
                  Résidence du Fleuve, appt 6A <BadgeStatut statut="payee" />
                </li>
                <li className="flex items-center justify-between gap-3 py-2.5">
                  Bureau du 30 Juin, 2e étage <BadgeStatut statut="payee" />
                </li>
              </ul>
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-bordure pt-3">
                <p className="text-[15px] text-texte-doux">À vous reverser</p>
                <p className="chiffres titre text-xl font-semibold text-cuivre">
                  {formaterMontant(1530)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Confiance. */}
      <section
        id="securite"
        className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
            Les loyers sont l&apos;argent de tes bailleurs.
          </h2>
          <div className="flex flex-col gap-5 text-lg leading-relaxed text-texte-doux">
            <p>
              <span className="font-semibold text-texte">
                Loyo ne touche jamais l&apos;argent.
              </span>{" "}
              Le locataire paie ton agence, comme aujourd&apos;hui. Loyo garde
              la trace, rien d&apos;autre.
            </p>
            <p>
              <span className="font-semibold text-texte">
                Chaque geste est signé.
              </span>{" "}
              Le journal montre qui a encaissé, modifié ou supprimé, et quand.
              Un agent peut encaisser, il ne peut rien effacer.
            </p>
            <p>
              <span className="font-semibold text-texte">
                Ton registre reste à toi.
              </span>{" "}
              Les agences sont isolées par la base de données elle-même,
              hébergée à Paris. Tu exportes tout en un fichier Excel, quand tu
              veux.
            </p>
          </div>
        </div>
      </section>

      {/* Tarifs. */}
      <section className="border-y border-bordure bg-surface" id="tarifs">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
          <h2 className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
            Un prix fixe, en dollars, sans engagement.
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-texte-doux">
            Tu commences avec {site.plans.gratuit.limiteBiens} biens,
            gratuitement. Le jour où tout ton portefeuille est dans Loyo, tu
            passes au plan {site.plans.pro.nom} et tu le règles en M-Pesa,
            Orange Money, Airtel Money ou par carte.
          </p>
          <div className="mt-12">
            <GrilleTarifs />
          </div>
        </div>
      </section>

      {/* Questions. */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 md:grid-cols-[1fr_2fr] md:py-32">
        <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em]">
          Tes questions
        </h2>
        <Faq />
      </section>

      {/* Fin : sobre, avec une vraie personne à qui écrire. */}
      <section className="border-t border-bordure">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 md:py-28 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
          <div>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              Essaie avec l&apos;agence Mbote Immo, puis avec la tienne.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-texte-doux">
              À l&apos;inscription, charge l&apos;exemple : une agence de
              Kinshasa, des loyers en dollars et en francs, payés, partiels et
              en retard. En deux minutes, tu sais si Loyo te convient.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <LienBouton
                href="/inscription"
                className="min-h-12 px-6 text-base"
              >
                Créer mon agence gratuitement
              </LienBouton>
              <p className="text-[15px] text-texte-doux">
                Une question ? {site.responsable}, le fondateur, répond lui-même
                à{" "}
                <a
                  href={`mailto:${site.contact}`}
                  className="font-medium text-accent-texte underline underline-offset-4"
                >
                  {site.contact}
                </a>
                .
              </p>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[16rem] overflow-hidden rounded-[24px] bg-texte lg:mr-0">
            <Video
              {...clips.facade}
              className="aspect-[9/14] w-full object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Fait({
  date,
  titre,
  children,
}: {
  date: string;
  titre: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-2 py-6 sm:grid-cols-[8.5rem_1fr] sm:gap-6">
      <p className="titre text-base font-semibold text-cuivre">{date}</p>
      <div>
        <h4 className="text-lg font-semibold">{titre}</h4>
        <p className="mt-1.5 text-[15px] leading-relaxed text-texte-doux">
          {children}
        </p>
      </div>
    </li>
  );
}

function Etape({
  date,
  titre,
  apercu,
  derniere = false,
  children,
}: {
  date: string;
  titre: string;
  apercu: React.ReactNode;
  derniere?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={`grid gap-4 border-t border-bordure py-10 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-x-10 lg:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)] ${derniere ? "border-b" : ""}`}
    >
      <p className="titre text-3xl font-semibold tracking-[-0.03em] text-cuivre">
        {date}
      </p>
      <div>
        <h3 className="text-xl font-semibold tracking-[-0.02em]">{titre}</h3>
        <div className="mt-3 max-w-md text-[15px] leading-relaxed text-texte-doux">
          {children}
        </div>
      </div>
      {apercu}
    </li>
  );
}

/** Fragment d'écran de Loyo, dans la troisième colonne de l'étape. */
function Apercu({ children }: { children: React.ReactNode }) {
  return (
    <div className="self-start rounded-2xl border border-bordure bg-surface p-5 md:col-start-2 lg:col-start-auto shadow-[0_1px_2px_rgb(16_25_21/0.04)]">
      {children}
    </div>
  );
}

function Calcul({ libelle, montant }: { libelle: string; montant: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-texte-doux">{libelle}</dt>
      <dd className="chiffres">{montant}</dd>
    </div>
  );
}
