"use client";

import { useState } from "react";
import { creerBien, modifierBien } from "@/app/tableau-de-bord/actions";
import { typesBien } from "@/lib/statuts";
import { BoutonEnvoi, Champ, Choix, Formulaire } from "./formulaire";
import { LienBouton } from "./ui";

type Bien = {
  id: string;
  nom: string;
  type: string;
  quartier: string;
  ville: string;
  adresse: string | null;
  proprietaire_id: string;
};

export function FormulaireBien({
  bien,
  proprietaires,
}: {
  bien?: Bien;
  proprietaires: { id: string; nom_complet: string }[];
}) {
  const [choix, setChoix] = useState(bien?.proprietaire_id ?? (proprietaires[0]?.id ?? "nouveau"));
  return (
    <Formulaire action={bien ? modifierBien : creerBien}>
      {bien ? <input type="hidden" name="id" value={bien.id} /> : null}
      <Champ nom="nom" libelle="Nom du bien" defaut={bien?.nom} placeholder="Résidence Les Palmiers, appt A3" requis />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choix
          nom="type"
          libelle="Type"
          defaut={bien?.type ?? "appartement"}
          options={Object.entries(typesBien).map(([valeur, libelle]) => ({ valeur, libelle }))}
        />
        <Champ nom="quartier" libelle="Quartier" defaut={bien?.quartier} placeholder="Gombe" requis />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ nom="ville" libelle="Ville" defaut={bien?.ville ?? "Kinshasa"} requis />
        <Champ nom="adresse" libelle="Adresse" defaut={bien?.adresse} placeholder="Rue, lot, repère" />
      </div>

      <fieldset className="flex flex-col gap-4 rounded-lg border border-bordure p-4">
        <legend className="px-1 text-sm font-medium">Propriétaire</legend>
        <Choix
          nom="proprietaire_id"
          libelle="Propriétaire du bien"
          defaut={choix}
          onChange={setChoix}
          options={[
            ...proprietaires.map((p) => ({ valeur: p.id, libelle: p.nom_complet })),
            { valeur: "nouveau", libelle: "+ Nouveau propriétaire" },
          ]}
        />
        {choix === "nouveau" ? (
          <>
            <Champ nom="nouveau_nom_complet" libelle="Nom complet" placeholder="Aminata Diabaté" requis />
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ
                nom="nouveau_telephone"
                libelle="Téléphone WhatsApp"
                type="tel"
                inputMode="tel"
                placeholder="+33 6 00 00 00 01"
                aide="Format international, avec l'indicatif du pays."
              />
              <Champ nom="nouveau_pays" libelle="Pays de résidence" defaut="République démocratique du Congo" requis />
            </div>
            <Champ nom="nouveau_email" libelle="E-mail" type="email" inputMode="email" />
          </>
        ) : null}
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <BoutonEnvoi enCours="Enregistrement…">{bien ? "Enregistrer" : "Ajouter le bien"}</BoutonEnvoi>
        <LienBouton href={bien ? `/tableau-de-bord/biens/${bien.id}` : "/tableau-de-bord/biens"} variante="discret">
          Annuler
        </LienBouton>
      </div>
    </Formulaire>
  );
}
