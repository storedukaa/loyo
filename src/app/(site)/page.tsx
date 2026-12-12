import { ApercuTelephone } from "@/components/apercu-telephone";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";
import { BadgeStatut, LienBouton } from "@/components/ui";
import { site } from "@/config/site";
import { formaterMontant } from "@/lib/format";

export default function Accueil() {
  return (
    <>
      {/* Ouverture */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pt-20 md:pb-24">
        <div>
          <p className="text-sm font-medium text-accent-texte">Suivi des loyers pour agences immobilières</p>
          <h1 className="mt-3 text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
            Qui n&apos;a pas payé ce mois-ci ? Tu le sais en 10 secondes.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-texte-doux">
            Pour les agences qui gèrent 30 à 200 logements, Loyo montre chaque matin qui n&apos;a pas payé, relance en
            un clic sur WhatsApp et envoie le rapport au propriétaire.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LienBouton href="/inscription">Créer le compte de mon agence</LienBouton>
            <LienBouton href="/tarifs" variante="secondaire">
              Voir les tarifs
            </LienBouton>
          </div>
          <p className="mt-4 text-sm text-texte-doux">
            Gratuit jusqu&apos;à {site.plans.gratuit.limiteBiens} biens. Pas de carte bancaire.
          </p>
        </div>
        <ApercuTelephone />
      </section>

      {/* Avant / après */}
      <section className="border-y border-bordure bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            La fin du mois, sans le cahier ni les 40 appels.
          </h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-bordure bg-bordure md:grid-cols-2">
            <div className="bg-fond p-6 sm:p-8">
              <p className="text-sm font-medium text-texte-doux">Aujourd&apos;hui</p>
              <ul className="mt-4 flex flex-col gap-4">
                {[
                  ["Le cahier", "Tu appelles les locataires un par un pour savoir qui a payé."],
                  ["Le fichier Excel", "Le soir, tu recopies tout. Une ligne oubliée, et le chiffre est faux."],
                  ["Les captures d'écran", "Chaque propriétaire attend sa photo du tableau sur WhatsApp."],
                  ["2 à 3 jours perdus", "Chaque mois. Pendant ce temps, des loyers dorment."],
                ].map(([t, d]) => (
                  <li key={t}>
                    <p className="font-medium">{t}</p>
                    <p className="text-sm text-texte-doux">{d}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-surface p-6 sm:p-8">
              <p className="text-sm font-medium text-accent-texte">Avec Loyo</p>
              <ul className="mt-4 flex flex-col gap-4">
                {[
                  ["Un tableau du mois", "Payé, partiel, en retard, à venir : tout est trié, les retards en haut."],
                  ["Deux touches par paiement", "Montant, date, Mobile Money ou espèces. Le reste se calcule seul."],
                  ["Un lien par propriétaire", "Il ouvre son rapport quand il veut, depuis Paris ou Montréal."],
                  ["Quelques minutes", "Le matin, avec ton café. Le reste du temps, tu fais ton métier."],
                ].map(([t, d]) => (
                  <li key={t}>
                    <p className="font-medium">{t}</p>
                    <p className="text-sm text-texte-doux">{d}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Les 3 fonctions, en situations */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">Trois moments du mois, trois gestes.</h2>

        <div className="mt-12 flex flex-col gap-16">
          <article className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="chiffres text-sm font-medium text-accent-texte">Le 6, à 8 h</p>
              <h3 className="mt-2 text-xl font-semibold">Tu ouvres Loyo et tu vois les retards.</h3>
              <p className="mt-3 text-texte-doux">
                Les loyers du mois sont créés automatiquement pour chaque bail. Les retards sont en haut, avec le montant
                qui reste. En haut de l&apos;écran : ce qui était attendu, ce qui est encaissé, et ton taux du mois.
              </p>
            </div>
            <div className="rounded-xl border border-bordure bg-surface p-4">
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-bordure bg-bordure text-sm">
                {[
                  ["Attendu", formaterMontant(1825000)],
                  ["Encaissé", formaterMontant(775000)],
                  ["En retard", formaterMontant(570000)],
                  ["Taux", "42 %"],
                ].map(([l, v]) => (
                  <div key={l} className="bg-surface p-3">
                    <p className="text-xs text-texte-doux">{l}</p>
                    <p className={`chiffres mt-0.5 font-semibold ${l === "En retard" ? "text-danger" : ""}`}>{v}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-3 divide-y divide-bordure text-sm">
                <li className="flex items-center justify-between py-2.5">
                  <span>Villa Riviera 3</span>
                  <BadgeStatut statut="en_retard" />
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span>Magasin Anoumabo</span>
                  <BadgeStatut statut="en_retard" />
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span>Appartement 8e tranche</span>
                  <BadgeStatut statut="partielle" />
                </li>
              </ul>
            </div>
          </article>

          <article className="grid items-center gap-8 md:grid-cols-2">
            <div className="md:order-last">
              <p className="text-sm font-medium text-accent-texte">Mariam n&apos;a pas encore payé</p>
              <h3 className="mt-2 text-xl font-semibold">Tu la relances en un clic, depuis ton WhatsApp.</h3>
              <p className="mt-3 text-texte-doux">
                Le bouton « Relancer » ouvre WhatsApp avec le message prêt : son prénom, le mois, le montant, le bien et
                le nom de ton agence. Tu le relis, tu l&apos;envoies. Pas d&apos;envoi automatique, pas de robot.
              </p>
            </div>
            <div className="rounded-xl border border-bordure bg-surface-2 p-4 sm:p-6">
              <p className="text-xs text-texte-doux">À : Mariam Koné</p>
              <div className="mt-3 max-w-sm rounded-2xl rounded-tl-sm bg-surface p-4 text-sm leading-relaxed">
                Bonjour Mariam, votre loyer de décembre 2026 ({formaterMontant(450000)}) pour Villa Riviera 3 n&apos;est
                pas encore réglé. Merci de nous contacter. Kaya Immo
              </div>
            </div>
          </article>

          <article className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-accent-texte">Mme Diabaté, à Paris, veut savoir</p>
              <h3 className="mt-2 text-xl font-semibold">Elle ouvre son rapport, sans te téléphoner.</h3>
              <p className="mt-3 text-texte-doux">
                Chaque propriétaire a un lien secret. Il n&apos;y voit que ses biens, le statut de chaque loyer, le total
                dû et le total encaissé. À jour en temps réel, lisible sur téléphone, imprimable.
              </p>
            </div>
            <div className="rounded-xl border border-bordure bg-surface p-4 sm:p-6">
              <p className="text-xs text-texte-doux">Rapport des loyers · décembre 2026</p>
              <p className="mt-1 font-semibold">Aminata Diabaté</p>
              <ul className="mt-4 divide-y divide-bordure text-sm">
                <li className="flex items-center justify-between py-2.5">
                  <span>Villa Riviera 3</span>
                  <BadgeStatut statut="en_retard" />
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span>Bureau rue du Commerce</span>
                  <BadgeStatut statut="payee" />
                </li>
                <li className="flex items-center justify-between py-2.5">
                  <span>Studio Danga</span>
                  <BadgeStatut statut="libre" />
                </li>
              </ul>
            </div>
          </article>
        </div>
      </section>

      {/* Diaspora */}
      <section className="bg-accent text-sur-accent">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-20">
          <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            Beaucoup de tes propriétaires vivent loin. Leur confiance tient à une chose : savoir.
          </h2>
          <div className="flex flex-col gap-4 text-base">
            <p>
              Un propriétaire à Paris ou à Montréal ne voit pas ses biens. Ce qu&apos;il attend de toi, c&apos;est une
              réponse claire, sans avoir à la demander.
            </p>
            <p>
              Avec Loyo, tu lui envoies une fois son lien sur WhatsApp. Ensuite, il regarde quand il veut. Toi, tu
              n&apos;envoies plus de captures d&apos;écran.
            </p>
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24" id="tarifs">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Des prix pensés pour une agence de 3 à 8 personnes.</h2>
        <p className="mt-3 max-w-2xl text-texte-doux">Commence gratuitement. Passe au plan {site.plans.pro.nom} quand Loyo te fait gagner du temps.</p>
        <div className="mt-10">
          <GrilleTarifs />
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_2fr] md:py-20">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Questions franches</h2>
            <p className="mt-3 text-texte-doux">Sur tes données, WhatsApp, et ce que Loyo ne fait pas encore.</p>
          </div>
          <Faq />
        </div>
      </section>

      {/* Dernier appel */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-24">
        <h2 className="mx-auto max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
          Essaie Loyo avec l&apos;exemple d&apos;une vraie agence, en deux minutes.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-texte-doux">
          Crée ton compte, puis clique sur « Charger l&apos;exemple Kaya Immo » : 8 biens, 7 locataires, des loyers payés
          et en retard. Tu vois tout de suite si Loyo est fait pour toi.
        </p>
        <LienBouton href="/inscription" className="mt-8">
          Créer mon compte gratuit
        </LienBouton>
      </section>
    </>
  );
}
