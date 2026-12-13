"use client";

import { inviter } from "@/app/tableau-de-bord/equipe/actions";
import { BoutonEnvoi, Formulaire } from "./formulaire";

export function FormulaireInvitation() {
  return (
    <Formulaire action={inviter} className="flex flex-col gap-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Rôle</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { valeur: "agent", titre: "Agent", texte: "Encaisse, relance, ajoute des biens et des charges. Ne supprime rien." },
            { valeur: "gerant", titre: "Gérant", texte: "Tous les droits : bailleurs, suppressions, équipe, journal." },
          ].map((r, i) => (
            <label
              key={r.valeur}
              className="flex cursor-pointer flex-col gap-0.5 rounded-md border border-bordure-forte bg-surface p-3 has-checked:border-accent has-checked:bg-accent-doux has-focus-visible:outline-2 has-focus-visible:outline-focus"
            >
              <input type="radio" name="role" value={r.valeur} defaultChecked={i === 0} className="sr-only" />
              <span className="font-medium">{r.titre}</span>
              <span className="text-sm text-texte-doux">{r.texte}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <BoutonEnvoi enCours="Création…" className="self-start">
        Créer un lien d&apos;invitation
      </BoutonEnvoi>
    </Formulaire>
  );
}
