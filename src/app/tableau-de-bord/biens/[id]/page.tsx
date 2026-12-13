import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BoutonConfirmer } from "@/components/actions-client";
import {
  FormulaireDepense,
  FormulaireRestitution,
} from "@/components/formulaires-bien";
import { BadgeStatut, Carte, EnTetePage, LienBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import {
  aujourdhui,
  formaterDate,
  formaterMois,
  formaterMontant,
  formaterTelephone,
  formaterTotaux,
  totauxParDevise,
} from "@/lib/format";
import {
  categoriesDepense,
  estStatut,
  typesBien,
  type TypeBien,
} from "@/lib/statuts";
import { estUuid } from "@/lib/validation";
import { supprimerBien, supprimerDepense, terminerBail } from "../../actions";

export const metadata: Metadata = { title: "Fiche du bien" };

export default async function PageBien({
  params,
}: PageProps<"/tableau-de-bord/biens/[id]">) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const { gerant } = await lireProfil();
  const [{ data: bien }, { data: historique }, { data: depenses }] =
    await Promise.all([
      supabase
        .from("biens")
        .select(
          "id, nom, type, quartier, ville, adresse, proprietaires(id, nom_complet, telephone, pays), baux(id, loyer_mensuel, jour_echeance, debut, fin, devise, garantie_montant, garantie_recue_le, garantie_restituee_le, garantie_retenue, garantie_motif_retenue, locataires(nom_complet, telephone))",
        )
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("vue_echeances")
        .select(
          "id, mois, montant_du, total_paye, reste_du, statut, locataire_nom, devise",
        )
        .eq("bien_id", id)
        .order("mois", { ascending: false })
        .limit(24),
      supabase
        .from("depenses")
        .select("id, categorie, libelle, montant, devise, faite_le")
        .eq("bien_id", id)
        .order("faite_le", { ascending: false })
        .limit(50),
    ]);
  if (!bien) notFound();

  const bail = bien.baux.find((b) => b.fin === null);
  const anciens = bien.baux
    .filter((b) => b.fin !== null)
    .sort((a, b) => (b.fin ?? "").localeCompare(a.fin ?? ""));
  const terminer = terminerBail.bind(null, bail?.id ?? "");
  const supprimer = supprimerBien.bind(null, bien.id);
  const jour = aujourdhui();
  const commercial = bien.type === "magasin" || bien.type === "bureau";
  // Garanties encore détenues sur des baux terminés : à restituer.
  const aRestituer = anciens.filter(
    (b) => b.garantie_montant !== null && !b.garantie_restituee_le,
  );
  const totalCharges = totauxParDevise(
    depenses ?? [],
    (d) => d.devise,
    (d) => d.montant,
  );

  return (
    <>
      <p className="mb-2 text-sm">
        <Link
          href="/tableau-de-bord/biens"
          className="text-texte-doux hover:text-texte hover:underline"
        >
          ← Biens
        </Link>
      </p>
      <EnTetePage
        titre={bien.nom}
        description={`${typesBien[bien.type as TypeBien] ?? bien.type} à ${bien.quartier}, ${bien.ville}${bien.adresse ? `. ${bien.adresse}` : ""}`}
        actions={
          <LienBouton
            href={`/tableau-de-bord/biens/${bien.id}/modifier`}
            variante="secondaire"
          >
            Modifier
          </LienBouton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Carte className="p-4 sm:p-5">
          <h2 className="text-sm font-medium text-texte-doux">Bail en cours</h2>
          {bail ? (
            <>
              <p className="mt-2 text-lg font-semibold">
                {bail.locataires?.nom_complet}
              </p>
              <p className="text-sm text-texte-doux">
                {formaterTelephone(bail.locataires?.telephone)}
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-texte-doux">Loyer</dt>
                  <dd className="chiffres font-medium">
                    {formaterMontant(bail.loyer_mensuel, bail.devise)}
                  </dd>
                </div>
                <div>
                  <dt className="text-texte-doux">Échéance</dt>
                  <dd className="font-medium">
                    le {bail.jour_echeance} du mois
                  </dd>
                </div>
                <div>
                  <dt className="text-texte-doux">Depuis</dt>
                  <dd className="font-medium">
                    {formaterDate(bail.debut, true)}
                  </dd>
                </div>
              </dl>
              <Garantie
                montant={bail.garantie_montant}
                loyer={bail.loyer_mensuel}
                devise={bail.devise}
                recueLe={bail.garantie_recue_le}
                restitueeLe={bail.garantie_restituee_le}
                retenue={bail.garantie_retenue}
                motif={bail.garantie_motif_retenue}
                commercial={commercial}
              />
              <div className="mt-4">
                <BoutonConfirmer
                  action={terminer}
                  question={`Terminer le bail de ${bail.locataires?.nom_complet} aujourd'hui ? Les échéances passées restent dans l'historique.`}
                  variante="secondaire"
                >
                  Terminer le bail
                </BoutonConfirmer>
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm text-texte-doux">Ce bien est libre.</p>
              <LienBouton
                href={`/tableau-de-bord/biens/${bien.id}/louer`}
                className="mt-4"
              >
                Mettre en location
              </LienBouton>
            </>
          )}
        </Carte>

        <Carte className="p-4 sm:p-5">
          <h2 className="text-sm font-medium text-texte-doux">Bailleur</h2>
          <p className="mt-2 text-lg font-semibold">
            {bien.proprietaires?.nom_complet}
          </p>
          <p className="text-sm text-texte-doux">
            {bien.proprietaires?.pays}
            {bien.proprietaires?.telephone
              ? `, ${formaterTelephone(bien.proprietaires.telephone)}`
              : ""}
          </p>
          <LienBouton
            href="/tableau-de-bord/proprietaires"
            variante="secondaire"
            className="mt-4"
          >
            Partager son rapport
          </LienBouton>
        </Carte>
      </div>

      {aRestituer.map((b) => (
        <Carte key={b.id} className="mt-4 border-alerte p-4 sm:p-5">
          <h2 className="font-semibold">
            Garantie à restituer à {b.locataires?.nom_complet}
          </h2>
          <p className="mt-1 text-sm text-texte-doux">
            Bail terminé le {formaterDate(b.fin ?? "", true)}. Garantie reçue :{" "}
            <span className="chiffres">
              {formaterMontant(b.garantie_montant, b.devise)}
            </span>
            .
          </p>
          <div className="mt-4">
            <FormulaireRestitution
              bailId={b.id}
              devise={b.devise}
              aujourdhui={jour}
            />
          </div>
        </Carte>
      ))}

      <h2 className="mt-8 mb-3 text-base font-semibold">
        Historique des échéances
      </h2>
      {historique && historique.length ? (
        <Carte className="overflow-hidden">
          <ul className="divide-y divide-bordure">
            {historique.map((h) => (
              <li
                key={h.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_7rem]"
              >
                <div className="min-w-0">
                  <p className="font-medium capitalize">
                    {formaterMois(h.mois ?? "")}
                  </p>
                  <p className="truncate text-sm text-texte-doux">
                    {h.locataire_nom}
                  </p>
                </div>
                <div className="sm:order-last">
                  {estStatut(h.statut) ? (
                    <BadgeStatut statut={h.statut} />
                  ) : null}
                </div>
                <p className="chiffres text-sm">
                  <span className="text-texte-doux">Dû </span>
                  {formaterMontant(h.montant_du, h.devise)}
                </p>
                <p className="chiffres text-right text-sm sm:text-left">
                  <span className="text-texte-doux">Payé </span>
                  {formaterMontant(h.total_paye, h.devise)}
                </p>
              </li>
            ))}
          </ul>
        </Carte>
      ) : (
        <Carte className="px-4 py-6 text-sm text-texte-doux">
          Aucune échéance pour ce bien.
        </Carte>
      )}

      <div className="mt-8 mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">
          Charges payées par l&apos;agence
        </h2>
        {depenses?.length ? (
          <p className="chiffres text-sm text-texte-doux">
            Total {formaterTotaux(totalCharges)}
          </p>
        ) : null}
      </div>
      <Carte className="overflow-hidden">
        {depenses?.length ? (
          <ul className="divide-y divide-bordure">
            {depenses.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium">
                    {categoriesDepense[
                      d.categorie as keyof typeof categoriesDepense
                    ] ?? d.categorie}
                  </p>
                  <p className="truncate text-sm text-texte-doux">
                    {formaterDate(d.faite_le, true)}
                    {d.libelle ? `, ${d.libelle}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="chiffres">
                    {formaterMontant(d.montant, d.devise)}
                  </p>
                  {gerant ? (
                    <BoutonConfirmer
                      action={supprimerDepense.bind(null, d.id)}
                      question="Supprimer cette charge ?"
                      variante="discret"
                    >
                      Supprimer
                    </BoutonConfirmer>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-4 text-sm text-texte-doux">
            Eau, électricité, groupe, gardiennage, réparations : chaque charge
            notée ici est déduite du reversement au bailleur.
          </p>
        )}
        <details className="group border-t border-bordure">
          <summary className="flex min-h-11 cursor-pointer list-none items-center px-4 text-[15px] font-medium text-accent-texte hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
            Ajouter une charge
          </summary>
          <div className="border-t border-bordure bg-fond p-4">
            <FormulaireDepense
              bienId={bien.id}
              devise={bail?.devise ?? "USD"}
              aujourdhui={jour}
            />
          </div>
        </details>
      </Carte>

      {anciens.length ? (
        <>
          <h2 className="mt-8 mb-3 text-base font-semibold">Baux terminés</h2>
          <Carte className="divide-y divide-bordure">
            {anciens.map((b) => (
              <p key={b.id} className="px-4 py-3 text-sm">
                <span className="font-medium">{b.locataires?.nom_complet}</span>
                <span className="text-texte-doux">
                  {" "}
                  du {formaterDate(b.debut, true)} au{" "}
                  {formaterDate(b.fin ?? "", true)}, loyer de{" "}
                </span>
                <span className="chiffres">
                  {formaterMontant(b.loyer_mensuel, b.devise)}
                </span>
                {b.garantie_restituee_le && b.garantie_montant !== null ? (
                  <span className="block text-texte-doux">
                    Garantie restituée le{" "}
                    {formaterDate(b.garantie_restituee_le, true)} :{" "}
                    <span className="chiffres">
                      {formaterMontant(
                        b.garantie_montant - (b.garantie_retenue ?? 0),
                        b.devise,
                      )}
                    </span>
                    {b.garantie_retenue ? (
                      <>
                        {" "}
                        rendus,{" "}
                        <span className="chiffres">
                          {formaterMontant(b.garantie_retenue, b.devise)}
                        </span>{" "}
                        retenus ({b.garantie_motif_retenue})
                      </>
                    ) : (
                      " rendus en entier"
                    )}
                    .
                  </span>
                ) : null}
              </p>
            ))}
          </Carte>
        </>
      ) : null}

      {gerant ? (
        <div className="mt-10 border-t border-bordure pt-6">
          <BoutonConfirmer
            action={supprimer}
            question={`Supprimer « ${bien.nom} » et tout son historique ? Cette action est définitive.`}
          >
            Supprimer ce bien
          </BoutonConfirmer>
        </div>
      ) : null}
    </>
  );
}

/** Registre de garantie : montant, nombre de mois, plafond légal (3 mois logement, 6 mois commercial). */
function Garantie({
  montant,
  loyer,
  devise,
  recueLe,
  restitueeLe,
  retenue,
  motif,
  commercial,
}: {
  montant: number | null;
  loyer: number;
  devise: string;
  recueLe: string | null;
  restitueeLe: string | null;
  retenue: number | null;
  motif: string | null;
  commercial: boolean;
}) {
  if (montant === null) {
    return (
      <p className="mt-4 text-sm text-texte-doux">
        Aucune garantie locative enregistrée pour ce bail.
      </p>
    );
  }
  const mois = loyer > 0 ? Math.round((montant / loyer) * 10) / 10 : 0;
  const plafond = commercial ? 6 : 3;
  const depasse = mois > plafond;
  return (
    <div
      className={`mt-4 rounded-lg border p-3 text-sm ${depasse ? "border-alerte bg-alerte-doux" : "border-bordure bg-fond"}`}
    >
      <p>
        <span className="font-medium">Garantie locative : </span>
        <span className="chiffres">{formaterMontant(montant, devise)}</span>,
        soit {String(mois).replace(".", ",")} mois de loyer
        {recueLe ? `, reçue le ${formaterDate(recueLe, true)}` : ""}.
      </p>
      {restitueeLe ? (
        <p className="mt-1 text-texte-doux">
          Restituée le {formaterDate(restitueeLe, true)}
          {retenue
            ? `, avec ${formaterMontant(retenue, devise)} retenus (${motif})`
            : ", en entier"}
          .
        </p>
      ) : (
        <p className="mt-1 text-texte-doux">
          Détenue par l&apos;agence. Elle se restitue ici quand le bail se
          termine.
        </p>
      )}
      {depasse ? (
        <p className="mt-1 text-alerte">
          La loi fixe la garantie à {plafond} mois pour un{" "}
          {commercial ? "local commercial" : "logement"}. Ce bail la dépasse.
        </p>
      ) : null}
    </div>
  );
}
