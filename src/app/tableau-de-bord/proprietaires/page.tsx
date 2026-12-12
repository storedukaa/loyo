import type { Metadata } from "next";
import { BoutonConfirmer, BoutonCopier } from "@/components/actions-client";
import { IconeWhatsApp } from "@/components/icones";
import { Carte, EnTetePage, EtatVide, LienBouton, styleBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { formaterTelephone } from "@/lib/format";
import { origine } from "@/lib/origine";
import { lienWhatsApp, messageRapport } from "@/lib/whatsapp";
import { regenererLien, supprimerProprietaire } from "../actions";

export const metadata: Metadata = { title: "Propriétaires" };

export default async function PageProprietaires() {
  const { supabase } = await exigerUtilisateur();
  const { nomAgence } = await lireProfil();
  const base = await origine();
  const { data } = await supabase
    .from("proprietaires")
    .select("id, nom_complet, telephone, pays, jeton_rapport, biens(id)")
    .order("nom_complet");
  const proprietaires = data ?? [];

  return (
    <>
      <EnTetePage
        titre="Propriétaires"
        description="Chaque propriétaire a un lien secret vers son rapport, sans compte à créer."
        actions={<LienBouton href="/tableau-de-bord/proprietaires/nouveau">Ajouter un propriétaire</LienBouton>}
      />
      {proprietaires.length === 0 ? (
        <EtatVide
          titre="Aucun propriétaire"
          texte="Ajoute les propriétaires dont tu gères les biens. Tu pourras leur envoyer leur rapport sur WhatsApp."
          actions={<LienBouton href="/tableau-de-bord/proprietaires/nouveau">Ajouter un propriétaire</LienBouton>}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {proprietaires.map((p) => {
            const lien = `${base}/rapport/${p.jeton_rapport}`;
            const nbBiens = p.biens.length;
            return (
              <li key={p.id}>
                <Carte className="p-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <p className="font-medium">{p.nom_complet}</p>
                    <p className="text-sm text-texte-doux">
                      {nbBiens} bien{nbBiens > 1 ? "s" : ""} · {p.pays}
                      {p.telephone ? ` · ${formaterTelephone(p.telephone)}` : ""}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <BoutonCopier texte={lien} />
                    <a
                      href={lienWhatsApp(p.telephone, messageRapport({ proprietaire: p.nom_complet, lien, agence: nomAgence }))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styleBouton.secondaire}
                    >
                      <IconeWhatsApp /> Envoyer par WhatsApp
                    </a>
                    <a href={lien} target="_blank" rel="noopener noreferrer" className={styleBouton.discret}>
                      Voir le rapport
                    </a>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 border-t border-bordure pt-2">
                    <LienBouton href={`/tableau-de-bord/proprietaires/${p.id}/modifier`} variante="discret">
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
                </Carte>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
