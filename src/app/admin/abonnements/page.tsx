import Link from "next/link";
import { ActionsAbonnement } from "@/components/admin/actions-abonnement";
import { BadgeEtat, BadgePlan, Panneau, TitreAdmin, VideAdmin } from "@/components/admin/ui-admin";
import { lireClients } from "@/lib/admin/donnees";
import { ETATS, estEtat, estPayant, libellesEtat, type Etat } from "@/lib/admin/etats";
import { exigerAdmin } from "@/lib/admin/garde";
import { dateFr, echeanceRelative, ilYa } from "@/lib/admin/temps";
import { site } from "@/config/site";
import { formaterMontant, formaterNombre } from "@/lib/format";

export const metadata = { title: "Abonnements · Admin" };

export default async function PageAbonnements({ searchParams }: PageProps<"/admin/abonnements">) {
  await exigerAdmin();
  const sp = await searchParams;
  const brut = Array.isArray(sp.etat) ? sp.etat[0] : sp.etat;
  const etat: Etat | "" = estEtat(brut) ? brut : "";

  // Les comptes membres d'une équipe n'ont pas d'abonnement propre : on ne garde que les agences.
  const agences = (await lireClients()).filter((c) => !c.membreDe);
  const compte = Object.fromEntries(ETATS.map((e) => [e, agences.filter((c) => c.etat === e).length])) as Record<Etat, number>;
  const payants = agences.filter((c) => estPayant(c.etat) && c.plan === "pro").length;
  const mrr = payants * site.plans.pro.prix;

  // Par défaut : les abonnements qui comptent (tout sauf « Inactif »), les plus proches de leur fin d'abord.
  const liste = agences
    .filter((c) => (etat ? c.etat === etat : c.etat !== "inactif"))
    .sort((a, b) => (a.finPeriode ?? a.essaiFin ?? "9").localeCompare(b.finPeriode ?? b.essaiFin ?? "9"));

  const onglet = (e: Etat | "", libelle: string, n: number) => {
    const actif = etat === e;
    return (
      <Link
        key={e || "tous"}
        href={e ? `/admin/abonnements?etat=${e}` : "/admin/abonnements"}
        aria-current={actif ? "page" : undefined}
        className={`rounded-xl border p-3 transition-colors ${actif ? "border-accent bg-accent-doux" : "border-bordure bg-surface hover:bg-surface-2"}`}
      >
        <span className={`block text-[13px] ${actif ? "font-medium text-accent-texte" : "text-texte-doux"}`}>{libelle}</span>
        <span className="chiffres titre mt-1 block text-[22px] leading-none font-semibold">{formaterNombre(n)}</span>
      </Link>
    );
  };

  return (
    <>
      <TitreAdmin
        titre="Abonnements"
        description={
          <>
            Revenu mensuel récurrent <strong className="font-medium text-texte">estimé</strong> :{" "}
            <span className="chiffres font-semibold text-texte">{formaterMontant(mrr, "USD")}</span> ({formaterNombre(payants)} abonné
            {payants > 1 ? "s" : ""} × {formaterMontant(site.plans.pro.prix, "USD")}).
          </>
        }
      />

      <nav aria-label="Filtrer par état" className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {onglet("", "En cours", agences.length - compte.inactif)}
        {ETATS.map((e) => onglet(e, libellesEtat[e], compte[e]))}
      </nav>

      <Panneau sansMarge>
        {liste.length === 0 ? (
          <VideAdmin
            texte={
              etat
                ? `Aucun abonnement « ${libellesEtat[etat]} » pour l'instant.`
                : "Aucun abonnement en cours. Quand une agence paie, ouvre sa fiche et clique « Activer 30 jours »."
            }
            action={
              <Link href="/admin/utilisateurs" className="text-[14px] font-medium text-accent-texte hover:underline">
                Voir les clients
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-bordure">
            {liste.map((c) => (
              <li key={c.id} className="px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/admin/utilisateurs/${c.id}`} className="block truncate text-[15px] font-medium hover:underline">
                      {c.nomAgence}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-texte-doux">
                      <BadgePlan plan={c.plan} />
                      {c.finPeriode ? (
                        <>
                          , fin le <span className="chiffres">{dateFr(c.finPeriode)}</span> ({echeanceRelative(c.finPeriode)})
                        </>
                      ) : c.essaiFin ? (
                        <>, essai jusqu&apos;au {dateFr(c.essaiFin)}</>
                      ) : null}
                      , vu {ilYa(c.vuLe).toLowerCase()}
                    </p>
                  </div>
                  <BadgeEtat etat={c.etat} />
                </div>
                <div className="mt-3">
                  <ActionsAbonnement clientId={c.id} nomAgence={c.nomAgence} plan={c.plan} finPeriode={c.finPeriode} compact />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panneau>
    </>
  );
}
