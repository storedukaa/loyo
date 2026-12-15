import type { Metadata } from "next";
import Link from "next/link";
import { BoutonImprimer } from "@/components/actions-client";
import { Logo } from "@/components/logo";
import { formaterDate, formaterMois, formaterMontant, formaterNombre, formaterTelephone } from "@/lib/format";
import { libellesMoyens } from "@/lib/statuts";
import { creerClientAnonyme } from "@/lib/supabase/anonyme";

export const metadata: Metadata = {
  title: "Quittance de loyer",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

const JETON = /^[0-9a-f]{32,128}$/i;

export default async function PageQuittance({ params }: PageProps<"/quittance/[jeton]">) {
  const { jeton } = await params;
  if (!JETON.test(jeton)) return <Invalide />;
  const { data, error } = await creerClientAnonyme().rpc("quittance", { p_jeton: jeton });
  const q = data?.[0];
  if (error || !q) return <Invalide />;

  const reste = Math.max(q.montant_du - q.total_paye, 0);
  const numero = String(q.numero).padStart(5, "0");
  const solde = reste === 0;
  const equivalent =
    q.taux_cdf && q.devise === "USD"
      ? `${formaterNombre(q.montant * q.taux_cdf)} CDF au taux de ${formaterNombre(q.taux_cdf)} CDF pour 1 USD`
      : q.taux_cdf && q.devise === "CDF"
        ? `${formaterNombre(Math.round((q.montant / q.taux_cdf) * 100) / 100)} USD au taux de ${formaterNombre(q.taux_cdf)} CDF pour 1 USD`
        : null;

  return (
    <main id="contenu" className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:py-12">
      <article className="rounded-2xl border border-bordure bg-surface p-5 sm:p-8 print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-4 border-b border-bordure pb-5">
          <div className="min-w-0">
            <p className="titre text-lg font-semibold">{q.agence}</p>
            <p className="text-sm text-texte-doux">
              {[q.agence_adresse, q.agence_ville].filter(Boolean).join(", ")}
            </p>
            {q.agence_telephone ? (
              <p className="chiffres text-sm text-texte-doux">{formaterTelephone(q.agence_telephone)}</p>
            ) : null}
          </div>
          <div className="text-right">
            <p className="text-sm text-texte-doux">Quittance</p>
            <p className="titre chiffres text-lg font-semibold">n°&nbsp;{numero}</p>
          </div>
        </header>

        <h1 className="titre mt-6 text-2xl font-semibold text-balance">
          Loyer de {formaterMois(q.mois)}
        </h1>
        <p className="mt-1 text-texte-doux">
          {q.bien}, {q.quartier}, {q.ville}
        </p>

        <p className="mt-6 leading-relaxed text-pretty">
          {q.agence} certifie avoir reçu de <span className="font-medium">{q.locataire}</span> la somme de{" "}
          <span className="chiffres font-semibold">{formaterMontant(q.montant, q.devise)}</span> le{" "}
          {formaterDate(q.paye_le, true)}, par {libellesMoyens[q.moyen] ?? q.moyen}, au titre du loyer de{" "}
          {formaterMois(q.mois)}.
        </p>
        {equivalent ? <p className="mt-2 text-sm text-texte-doux">Soit {equivalent}.</p> : null}

        <dl className="mt-6 divide-y divide-bordure rounded-lg border border-bordure">
          <Ligne libelle="Loyer du mois" valeur={formaterMontant(q.montant_du, q.devise)} />
          <Ligne libelle="Payé à ce jour" valeur={formaterMontant(q.total_paye, q.devise)} />
          <Ligne
            libelle={solde ? "Solde" : "Reste dû"}
            valeur={solde ? "Loyer entièrement réglé" : formaterMontant(reste, q.devise)}
            fort
            ton={solde ? "succes" : "alerte"}
          />
        </dl>

        <p className="mt-6 text-xs text-texte-doux">
          Quittance émise le {formaterDate(q.emis_le.slice(0, 10), true)}. Elle vaut reçu pour la somme indiquée et ne
          libère pas des loyers antérieurs restés impayés.
        </p>
      </article>

      <div className="ne-pas-imprimer mt-6 flex flex-wrap items-center justify-between gap-3">
        <BoutonImprimer />
        <p className="text-xs text-texte-doux">
          Tenue avec{" "}
          <Link href="/" className="underline">
            Loyo
          </Link>
        </p>
      </div>
    </main>
  );
}

function Ligne({
  libelle,
  valeur,
  fort,
  ton,
}: {
  libelle: string;
  valeur: string;
  fort?: boolean;
  ton?: "succes" | "alerte";
}) {
  const couleur = ton === "succes" ? "text-succes" : ton === "alerte" ? "text-alerte" : "";
  return (
    <div className="flex items-baseline justify-between gap-4 px-4 py-3">
      <dt className="text-sm text-texte-doux">{libelle}</dt>
      <dd className={`chiffres text-right ${fort ? "font-semibold" : ""} ${couleur}`}>{valeur}</dd>
    </div>
  );
}

function Invalide() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Logo taille={28} />
      <h1 className="mt-8 text-xl font-semibold">Quittance introuvable</h1>
      <p className="mt-2 text-sm text-texte-doux">Vérifiez le lien reçu ou demandez-le à votre agence.</p>
    </div>
  );
}
