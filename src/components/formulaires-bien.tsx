"use client";

import { ajouterDepense, restituerGarantie } from "@/app/tableau-de-bord/actions";
import { DEVISES, estDevise } from "@/lib/format";
import { categoriesDepense } from "@/lib/statuts";
import { BoutonEnvoi, Champ, Choix, Formulaire } from "./formulaire";

/** Restitution de la garantie : retenue justifiée éventuelle, date. */
export function FormulaireRestitution({
  bailId,
  devise,
  aujourdhui,
}: {
  bailId: string;
  devise: string;
  aujourdhui: string;
}) {
  const code = estDevise(devise) ? DEVISES[devise] : devise;
  return (
    <Formulaire action={restituerGarantie} className="flex flex-col gap-4">
      <input type="hidden" name="bail_id" value={bailId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Champ
          nom="garantie_retenue"
          libelle={`Retenue (${code})`}
          inputMode="numeric"
          defaut={0}
          aide="0 si la garantie est rendue en entier."
        />
        <Champ nom="garantie_restituee_le" libelle="Restituée le" type="date" defaut={aujourdhui} max={aujourdhui} requis />
      </div>
      <Champ
        nom="garantie_motif_retenue"
        libelle="Motif de la retenue"
        placeholder="Peinture du salon, 2 vitres cassées…"
        aide="Obligatoire dès qu'une somme est retenue. Le locataire le verra."
      />
      <BoutonEnvoi enCours="Enregistrement…" className="self-start">
        Enregistrer la restitution
      </BoutonEnvoi>
    </Formulaire>
  );
}

/** Charge payée par l'agence pour un bien. */
export function FormulaireDepense({
  bienId,
  devise,
  aujourdhui,
}: {
  bienId: string;
  devise: string;
  aujourdhui: string;
}) {
  return (
    <Formulaire action={ajouterDepense} className="flex flex-col gap-4">
      <input type="hidden" name="bien_id" value={bienId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Choix
          nom="categorie"
          libelle="Nature"
          options={Object.entries(categoriesDepense).map(([valeur, libelle]) => ({ valeur, libelle }))}
          defaut="eau"
        />
        <Champ nom="libelle" libelle="Détail" placeholder="Facture de novembre…" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Champ nom="montant" libelle="Montant" inputMode="numeric" requis />
        <Choix
          nom="devise"
          libelle="Devise"
          options={[
            { valeur: "USD", libelle: "USD" },
            { valeur: "CDF", libelle: "CDF" },
          ]}
          defaut={devise === "CDF" ? "CDF" : "USD"}
        />
        <Champ nom="faite_le" libelle="Payée le" type="date" defaut={aujourdhui} max={aujourdhui} requis />
      </div>
      <BoutonEnvoi enCours="Enregistrement…" className="self-start">
        Enregistrer la charge
      </BoutonEnvoi>
    </Formulaire>
  );
}
