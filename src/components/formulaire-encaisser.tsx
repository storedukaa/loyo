"use client";

import { encaisser } from "@/app/tableau-de-bord/actions";
import { moyensPaiement } from "@/lib/statuts";
import { BoutonEnvoi, Champ, Choix, Formulaire } from "./formulaire";

export function FormulaireEncaisser({
  echeanceId,
  reste,
  aujourdhui,
}: {
  echeanceId: string;
  reste: number;
  aujourdhui: string;
}) {
  return (
    <Formulaire action={encaisser} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <input type="hidden" name="echeance_id" value={echeanceId} />
      <Champ
        nom="montant"
        libelle="Montant (FCFA)"
        inputMode="numeric"
        defaut={reste}
        aide="Un paiement partiel est possible."
        requis
      />
      <Champ nom="paye_le" libelle="Payé le" type="date" defaut={aujourdhui} max={aujourdhui} requis />
      <Choix
        nom="moyen"
        libelle="Moyen"
        defaut="mobile_money"
        options={Object.entries(moyensPaiement).map(([valeur, libelle]) => ({ valeur, libelle }))}
      />
      <BoutonEnvoi enCours="Enregistrement…">Enregistrer</BoutonEnvoi>
    </Formulaire>
  );
}
