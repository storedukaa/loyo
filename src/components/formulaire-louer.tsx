"use client";

import { useState } from "react";
import { mettreEnLocation } from "@/app/tableau-de-bord/actions";
import { BoutonEnvoi, Champ, Choix, Formulaire } from "./formulaire";
import { LienBouton } from "./ui";

export function FormulaireLouer({
  bienId,
  locataires,
  aujourdhui,
}: {
  bienId: string;
  locataires: { id: string; nom_complet: string }[];
  aujourdhui: string;
}) {
  const [choix, setChoix] = useState(locataires.length ? "" : "nouveau");
  return (
    <Formulaire action={mettreEnLocation}>
      <input type="hidden" name="bien_id" value={bienId} />
      <fieldset className="flex flex-col gap-4 rounded-lg border border-bordure p-4">
        <legend className="px-1 text-sm font-medium">Locataire</legend>
        <Choix
          nom="locataire_id"
          libelle="Qui loue ce bien ?"
          defaut={choix}
          onChange={setChoix}
          vide={locataires.length ? "Choisir un locataire" : undefined}
          options={[
            ...locataires.map((l) => ({ valeur: l.id, libelle: l.nom_complet })),
            { valeur: "nouveau", libelle: "+ Nouveau locataire" },
          ]}
        />
        {choix === "nouveau" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ nom="nouveau_nom_complet" libelle="Nom complet" placeholder="Mariam Koné" requis />
            <Champ
              nom="nouveau_telephone"
              libelle="Téléphone WhatsApp"
              type="tel"
              inputMode="tel"
              placeholder="+225 07 00 00 00 01"
              aide="Sert pour la relance WhatsApp."
              requis
            />
          </div>
        ) : null}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-3">
        <Champ nom="loyer_mensuel" libelle="Loyer mensuel (FCFA)" inputMode="numeric" placeholder="150 000" requis />
        <Champ
          nom="jour_echeance"
          libelle="Jour d'échéance"
          type="number"
          inputMode="numeric"
          min={1}
          max={28}
          defaut={5}
          aide="Le loyer est dû au plus tard ce jour-là (1 à 28)."
          requis
        />
        <Champ nom="debut" libelle="Début du bail" type="date" defaut={aujourdhui} requis />
      </div>
      <div className="flex flex-wrap gap-2">
        <BoutonEnvoi enCours="Création du bail…">Mettre en location</BoutonEnvoi>
        <LienBouton href={`/tableau-de-bord/biens/${bienId}`} variante="discret">
          Annuler
        </LienBouton>
      </div>
    </Formulaire>
  );
}
