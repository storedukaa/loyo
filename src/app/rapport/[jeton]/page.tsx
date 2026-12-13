import type { Metadata } from "next";
import Link from "next/link";
import { Facade } from "@/components/facade";
import { Logo } from "@/components/logo";
import { SelecteurMois } from "@/components/selecteur-mois";
import { BadgeStatut, Carte } from "@/components/ui";
import { formaterMois, formaterMontant, formaterTotaux, lireMois, totauxParDevise } from "@/lib/format";
import { estStatut, ordreStatut, type Statut } from "@/lib/statuts";
import { creerClientAnonyme } from "@/lib/supabase/anonyme";

export const metadata: Metadata = {
  title: "Rapport des loyers",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

const JETON = /^[0-9a-f]{32,128}$/i;

export default async function PageRapport({ params, searchParams }: PageProps<"/rapport/[jeton]">) {
  const { jeton } = await params;
  const mois = lireMois((await searchParams).mois);

  if (!JETON.test(jeton)) return <LienInvalide />;
  const { data, error } = await creerClientAnonyme().rpc("rapport_proprietaire", { p_jeton: jeton, p_mois: mois });
  if (error || !data || data.length === 0) return <LienInvalide />;

  const lignes = data
    .map((l) => ({ ...l, statut: (estStatut(l.statut) ? l.statut : "a_venir") as Statut }))
    .sort((a, b) => ordreStatut[a.statut] - ordreStatut[b.statut] || a.bien.localeCompare(b.bien));
  const du = totauxParDevise(lignes.filter((l) => l.statut !== "libre"), (l) => l.devise, (l) => l.montant_du);
  const paye = totauxParDevise(lignes.filter((l) => l.statut !== "libre"), (l) => l.devise, (l) => l.paye);
  const { proprietaire, agence } = lignes[0];

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:py-12">
      <header className="mb-8 flex items-center justify-between gap-4">
        <p className="text-sm text-texte-doux">{agence ?? "Votre agence"}</p>
        <Logo taille={20} />
      </header>

      <p className="text-sm text-texte-doux">Rapport des loyers</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{proprietaire}</h1>

      <div className="ne-pas-imprimer mt-6">
        <SelecteurMois mois={mois} base={`/rapport/${jeton}`} />
      </div>
      <p className="mt-6 hidden text-base font-medium capitalize print:block">{formaterMois(mois)}</p>

      <dl className="mt-6 grid grid-cols-2 overflow-hidden rounded-lg border border-bordure bg-surface">
        <div className="border-r border-bordure p-4">
          <dt className="text-xs font-medium text-texte-doux">Total dû</dt>
          <dd className="chiffres mt-1 text-xl font-semibold tracking-tight">{formaterTotaux(du)}</dd>
        </div>
        <div className="p-4">
          <dt className="text-xs font-medium text-texte-doux">Total encaissé</dt>
          <dd className="chiffres mt-1 text-xl font-semibold tracking-tight">{formaterTotaux(paye)}</dd>
        </div>
      </dl>

      <section aria-label="Vos biens" className="ne-pas-imprimer mt-4 rounded-lg border border-bordure bg-surface p-4 sm:p-6">
        <Facade
          fenetres={lignes.map((l, i) => ({
            id: `${i}`,
            bien: l.bien,
            locataire: null,
            du: l.montant_du,
            reste: Math.max(l.montant_du - l.paye, 0),
            devise: l.devise,
            statut: l.statut,
          }))}
          enseigne={agence ?? "Vos biens"}
          colonnes={lignes.length > 6 ? 4 : 3}
        />
      </section>

      <Carte className="mt-4 overflow-hidden">
        <ul className="divide-y divide-bordure">
          {lignes.map((l, i) => (
            <li key={`${l.bien}-${i}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 px-4 py-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{l.bien}</p>
                <p className="text-sm text-texte-doux">{l.quartier}</p>
              </div>
              <div className="justify-self-end">
                <BadgeStatut statut={l.statut} />
              </div>
              {l.statut !== "libre" ? (
                <p className="chiffres col-span-2 text-sm text-texte-doux">
                  Payé {formaterMontant(l.paye, l.devise)} sur {formaterMontant(l.montant_du, l.devise)}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </Carte>

      <p className="mt-8 text-xs text-texte-doux">
        Ce rapport est mis à jour en temps réel par {agence ?? "votre agence"}. Ce lien est personnel : ne le partagez pas.
      </p>
      <p className="ne-pas-imprimer mt-2 text-xs text-texte-doux">
        Propulsé par{" "}
        <Link href="/" className="underline">
          Loyo
        </Link>
      </p>
    </div>
  );
}

function LienInvalide() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Logo taille={28} />
      <h1 className="mt-8 text-xl font-semibold">Lien invalide ou expiré</h1>
      <p className="mt-2 text-sm text-texte-doux">Demandez un nouveau lien à votre agence.</p>
    </div>
  );
}
