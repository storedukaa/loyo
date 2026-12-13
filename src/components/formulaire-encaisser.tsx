"use client";

import { encaisser } from "@/app/tableau-de-bord/actions";
import { DEVISES, estDevise } from "@/lib/format";
import { moyensPaiement } from "@/lib/statuts";
import { BoutonEnvoi, Champ, Formulaire } from "./formulaire";

export function FormulaireEncaisser({
  echeanceId,
  reste,
  devise,
  aujourdhui,
}: {
  echeanceId: string;
  reste: number;
  devise: string;
  aujourdhui: string;
}) {
  const code = estDevise(devise) ? DEVISES[devise] : devise;
  return (
    <Formulaire action={encaisser} className="flex flex-col gap-4">
      <input type="hidden" name="echeance_id" value={echeanceId} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Payé par</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(moyensPaiement).map(([valeur, libelle], i) => (
            <label
              key={valeur}
              className="flex min-h-11 cursor-pointer items-center rounded-lg border border-bordure-forte bg-surface px-3 text-[15px] has-checked:border-accent has-checked:bg-accent-doux has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-focus"
            >
              <input type="radio" name="moyen" value={valeur} defaultChecked={i === 0} className="sr-only" />
              {libelle}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-3">
        <Champ nom="montant" libelle={`Montant (${code})`} inputMode="numeric" defaut={reste} aide="Un paiement partiel est possible." requis />
        <Champ nom="paye_le" libelle="Payé le" type="date" defaut={aujourdhui} max={aujourdhui} requis />
        <Champ
          nom="taux_cdf"
          libelle="Taux du jour"
          inputMode="numeric"
          placeholder="2 850"
          aide="Francs congolais pour 1 USD. Il figure sur la quittance."
        />
      </div>
      <BoutonEnvoi enCours="Enregistrement…" className="self-start">
        Enregistrer l&apos;encaissement
      </BoutonEnvoi>
    </Formulaire>
  );
}
