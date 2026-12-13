import type { Metadata } from "next";
import { BoutonConfirmer, BoutonCopier } from "@/components/actions-client";
import { IconeWhatsApp } from "@/components/icones";
import { SelecteurMois } from "@/components/selecteur-mois";
import {
  Carte,
  EnTetePage,
  EtatVide,
  LienBouton,
  styleBouton,
} from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import {
  formaterMois,
  formaterMontant,
  formaterTelephone,
  lireMois,
} from "@/lib/format";
import { origine } from "@/lib/origine";
import { lienWhatsApp, messageRapport } from "@/lib/whatsapp";
import { regenererLien, supprimerProprietaire } from "../actions";

export const metadata: Metadata = { title: "Bailleurs" };

export default async function PageBailleurs({
  searchParams,
}: PageProps<"/tableau-de-bord/proprietaires">) {
  const { supabase } = await exigerUtilisateur();
  const [{ nomAgence, gerant }, base, sp] = await Promise.all([
    lireProfil(),
    origine(),
    searchParams,
  ]);
  const mois = lireMois(sp.mois);
  const { data } = await supabase
    .from("proprietaires")
    .select(
      "id, nom_complet, telephone, pays, jeton_rapport, commission_pct, biens(id)",
    )
    .order("nom_complet");
  const bailleurs = data ?? [];

  // Reversement du mois, devise par devise : encaissé, commission, charges, à reverser.
  const reversements = await Promise.all(
    bailleurs.map((b) =>
      supabase.rpc("reversement_proprietaire", {
        p_jeton: b.jeton_rapport,
        p_mois: mois,
      }),
    ),
  );

  return (
    <>
      <EnTetePage
        titre="Bailleurs"
        description="Ce que tu dois reverser à chacun, et son rapport en ligne sans compte à créer."
        actions={
          <LienBouton href="/tableau-de-bord/proprietaires/nouveau">
            Ajouter un bailleur
          </LienBouton>
        }
      />
      {bailleurs.length === 0 ? (
        <EtatVide
          titre="Aucun bailleur"
          texte="Ajoute les bailleurs dont tu gères les biens. Loyo calcule ta commission, déduit les charges et prépare leur rapport à envoyer sur WhatsApp."
          actions={
            <LienBouton href="/tableau-de-bord/proprietaires/nouveau">
              Ajouter un bailleur
            </LienBouton>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-texte-doux">
              Reversements de {formaterMois(mois)}
            </p>
            <SelecteurMois mois={mois} base="/tableau-de-bord/proprietaires" />
          </div>
          <ul className="flex flex-col gap-3">
            {bailleurs.map((p, i) => {
              const lien = `${base}/rapport/${p.jeton_rapport}`;
              const nbBiens = p.biens.length;
              const lignes = reversements[i].data ?? [];
              return (
                <li key={p.id}>
                  <Carte className="p-4 sm:p-5">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <p className="font-semibold">{p.nom_complet}</p>
                      <p className="text-sm text-texte-doux">
                        {nbBiens} bien{nbBiens > 1 ? "s" : ""}, {p.pays}
                        {p.telephone
                          ? `, ${formaterTelephone(p.telephone)}`
                          : ""}
                      </p>
                    </div>

                    {lignes.length ? (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[30rem] text-sm">
                          <thead>
                            <tr className="text-left text-xs text-texte-doux">
                              <th scope="col" className="pb-2 font-medium">
                                Devise
                              </th>
                              <th
                                scope="col"
                                className="pb-2 text-right font-medium"
                              >
                                Encaissé
                              </th>
                              <th
                                scope="col"
                                className="pb-2 text-right font-medium"
                              >
                                Commission (
                                {String(Number(p.commission_pct)).replace(
                                  ".",
                                  ",",
                                )}{" "}
                                %)
                              </th>
                              <th
                                scope="col"
                                className="pb-2 text-right font-medium"
                              >
                                Charges
                              </th>
                              <th
                                scope="col"
                                className="pb-2 text-right font-medium"
                              >
                                À reverser
                              </th>
                            </tr>
                          </thead>
                          <tbody className="chiffres">
                            {lignes.map((l) => (
                              <tr
                                key={l.devise}
                                className="border-t border-bordure"
                              >
                                <th
                                  scope="row"
                                  className="py-2 text-left font-medium"
                                >
                                  {l.devise}
                                </th>
                                <td className="py-2 text-right">
                                  {formaterMontant(l.encaisse, l.devise)}
                                </td>
                                <td className="py-2 text-right text-texte-doux">
                                  − {formaterMontant(l.commission, l.devise)}
                                </td>
                                <td className="py-2 text-right text-texte-doux">
                                  − {formaterMontant(l.charges, l.devise)}
                                </td>
                                <td
                                  className={`py-2 text-right font-semibold ${l.a_reverser < 0 ? "text-danger" : ""}`}
                                >
                                  {l.a_reverser < 0
                                    ? `Avance ${formaterMontant(-l.a_reverser, l.devise)}`
                                    : formaterMontant(l.a_reverser, l.devise)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {lignes.some((l) => l.a_reverser < 0) ? (
                          <p className="mt-2 text-sm text-texte-doux">
                            Avance : ce mois-ci, les charges et la commission dépassent les loyers encaissés. La
                            différence se déduit du prochain reversement.
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-texte-doux">
                        Aucun loyer encaissé ni aucune charge en{" "}
                        {formaterMois(mois)}.
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={lienWhatsApp(
                          p.telephone,
                          messageRapport({
                            proprietaire: p.nom_complet,
                            lien,
                            agence: nomAgence,
                          }),
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styleBouton.secondaire}
                      >
                        <IconeWhatsApp /> Envoyer son rapport
                      </a>
                      <BoutonCopier texte={lien} />
                      <a
                        href={lien}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styleBouton.discret}
                      >
                        Voir le rapport
                      </a>
                    </div>
                    {gerant ? (
                      <div className="mt-2 flex flex-wrap gap-2 border-t border-bordure pt-2">
                        <LienBouton
                          href={`/tableau-de-bord/proprietaires/${p.id}/modifier`}
                          variante="discret"
                        >
                          Modifier
                        </LienBouton>
                        <BoutonConfirmer
                          action={regenererLien.bind(null, p.id)}
                          question={`Régénérer le lien de ${p.nom_complet} ? L'ancien lien ne marchera plus.`}
                          variante="discret"
                        >
                          Régénérer le lien
                        </BoutonConfirmer>
                        {nbBiens === 0 ? (
                          <BoutonConfirmer
                            action={supprimerProprietaire.bind(null, p.id)}
                            question={`Supprimer ${p.nom_complet} ?`}
                            variante="discret"
                          >
                            Supprimer
                          </BoutonConfirmer>
                        ) : null}
                      </div>
                    ) : null}
                  </Carte>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
