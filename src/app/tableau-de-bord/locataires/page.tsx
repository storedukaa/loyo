import type { Metadata } from "next";
import Link from "next/link";
import { BoutonConfirmer } from "@/components/actions-client";
import { Carte, EnTetePage, EtatVide, LienBouton } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { formaterTelephone } from "@/lib/format";
import { supprimerLocataire } from "../actions";

export const metadata: Metadata = { title: "Locataires" };

export default async function PageLocataires() {
  const { supabase } = await exigerUtilisateur();
  const { data } = await supabase
    .from("locataires")
    .select("id, nom_complet, telephone, baux(id, fin, bien_id, biens(nom))")
    .order("nom_complet");
  const locataires = data ?? [];
  return (
    <>
      <EnTetePage
        titre="Locataires"
        description={`${locataires.length} locataire${locataires.length > 1 ? "s" : ""}.`}
        actions={<LienBouton href="/tableau-de-bord/locataires/nouveau">Ajouter un locataire</LienBouton>}
      />
      {locataires.length === 0 ? (
        <EtatVide
          titre="Aucun locataire"
          texte="Ajoute un locataire ici, ou directement en mettant un bien en location."
          actions={<LienBouton href="/tableau-de-bord/locataires/nouveau">Ajouter un locataire</LienBouton>}
        />
      ) : (
        <Carte className="overflow-hidden">
          <ul className="divide-y divide-bordure">
            {locataires.map((l) => {
              const actif = l.baux.find((b) => b.fin === null);
              const aHistorique = l.baux.length > 0;
              return (
                <li key={l.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{l.nom_complet}</p>
                    <p className="truncate text-sm text-texte-doux">
                      <span className="chiffres">{formaterTelephone(l.telephone)}</span>
                      {" · "}
                      {actif ? (
                        <Link href={`/tableau-de-bord/biens/${actif.bien_id}`} className="hover:underline">
                          {actif.biens?.nom}
                        </Link>
                      ) : (
                        "sans bail en cours"
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <LienBouton href={`/tableau-de-bord/locataires/${l.id}/modifier`} variante="secondaire">
                      Modifier
                    </LienBouton>
                    {!aHistorique ? (
                      <BoutonConfirmer
                        action={supprimerLocataire.bind(null, l.id)}
                        question={`Supprimer ${l.nom_complet} ?`}
                        variante="discret"
                      >
                        Supprimer
                      </BoutonConfirmer>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </Carte>
      )}
    </>
  );
}
