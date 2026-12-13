import type { Metadata } from "next";
import Link from "next/link";
import { BadgeStatut, Carte, EnTetePage, EtatVide, LienBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";
import { formaterMontant, moisCourant } from "@/lib/format";
import { estStatut, typesBien, type Statut, type TypeBien } from "@/lib/statuts";

export const metadata: Metadata = { title: "Biens" };

export default async function PageBiens() {
  const { supabase } = await exigerUtilisateur();
  const { plan } = await lireProfil();
  const mois = moisCourant();
  const [{ data: biens }, { data: echeances }] = await Promise.all([
    supabase
      .from("biens")
      .select("id, nom, quartier, type, proprietaires(nom_complet), baux(id, loyer_mensuel, devise, fin, locataires(nom_complet))")
      .order("quartier")
      .order("nom"),
    supabase.from("vue_echeances").select("bien_id, statut").eq("mois", mois),
  ]);

  const statutDuMois = new Map<string, Statut>();
  for (const e of echeances ?? []) if (e.bien_id && estStatut(e.statut)) statutDuMois.set(e.bien_id, e.statut);
  const liste = biens ?? [];
  const limite = planDe(plan).limiteBiens;

  return (
    <>
      <EnTetePage
        titre="Biens"
        description={`${liste.length} bien${liste.length > 1 ? "s" : ""} sur ${limite} avec le plan ${planDe(plan).nom}.`}
        actions={
          <>
            <LienBouton href="/tableau-de-bord/import" variante="secondaire">
              Importer un fichier
            </LienBouton>
            <LienBouton href="/tableau-de-bord/biens/nouveau">Ajouter un bien</LienBouton>
          </>
        }
      />
      {liste.length === 0 ? (
        <EtatVide
          titre="Aucun bien pour l'instant"
          texte="Ajoute un logement, un magasin ou un bureau. Tu pourras ensuite le mettre en location."
          actions={
            <>
              <LienBouton href="/tableau-de-bord/biens/nouveau">Ajouter mon premier bien</LienBouton>
              <LienBouton href="/tableau-de-bord/import" variante="secondaire">
                Importer mon fichier Excel
              </LienBouton>
            </>
          }
        />
      ) : (
        <Carte className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,1fr)_7rem] gap-4 border-b border-bordure bg-surface-2 px-4 py-2.5 text-xs font-medium text-texte-doux lg:grid">
            <span>Bien</span>
            <span>Bailleur</span>
            <span>Locataire actuel</span>
            <span className="text-right">Loyer</span>
            <span>Ce mois-ci</span>
          </div>
          <ul className="divide-y divide-bordure">
            {liste.map((b) => {
              const bail = b.baux.find((x) => x.fin === null);
              const statut: Statut = bail ? (statutDuMois.get(b.id) ?? "a_venir") : "libre";
              return (
                <li key={b.id}>
                  <Link
                    href={`/tableau-de-bord/biens/${b.id}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 px-4 py-4 hover:bg-surface-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,1fr)_7rem] lg:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{b.nom}</p>
                      <p className="truncate text-sm text-texte-doux">
                        {typesBien[b.type as TypeBien] ?? b.type}, {b.quartier}
                      </p>
                    </div>
                    <div className="lg:order-last">
                      <BadgeStatut statut={statut} />
                    </div>
                    <p className="truncate text-sm text-texte-doux lg:text-texte">
                      <span className="lg:hidden">Bailleur : </span>
                      {b.proprietaires?.nom_complet}
                    </p>
                    <p className="chiffres text-right text-sm lg:hidden">{bail ? formaterMontant(bail.loyer_mensuel, bail.devise) : "—"}</p>
                    <p className="truncate text-sm text-texte-doux lg:text-texte">
                      <span className="lg:hidden">Locataire : </span>
                      {bail?.locataires?.nom_complet ?? "Aucun"}
                    </p>
                    <p className="chiffres hidden text-right text-sm lg:block">
                      {bail ? formaterMontant(bail.loyer_mensuel, bail.devise) : "—"}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Carte>
      )}
    </>
  );
}
