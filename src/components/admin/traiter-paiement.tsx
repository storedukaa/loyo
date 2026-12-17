"use client";

import { useActionState } from "react";
import { traiterPaiement } from "@/app/admin/actions";
import { styleBouton } from "@/components/ui";

/** Valider ou rejeter un paiement « à vérifier » (avec confirmation). */
export function TraiterPaiement({ paiementId, clientId, resume }: { paiementId: string; clientId: string; resume: string }) {
  const [etat, envoyer, enCours] = useActionState(traiterPaiement, {});
  if (etat.succes) return <p role="status" className="text-[13px] text-succes">{etat.succes}</p>;
  return (
    <form
      action={envoyer}
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        const decision = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
        const q =
          decision === "valider"
            ? `Valider ${resume} ? 30 jours de plan Agence s'ajoutent au client, et l'action est notée au journal.`
            : `Rejeter ${resume} ? Le client ne reçoit aucun jour, et l'action est notée au journal.`;
        if (!window.confirm(q)) e.preventDefault();
      }}
    >
      <input type="hidden" name="paiement" value={paiementId} />
      <input type="hidden" name="client" value={clientId} />
      <button type="submit" name="decision" value="valider" disabled={enCours} className={`${styleBouton.principal} min-h-9 px-3 text-[13.5px]`}>
        Valider
      </button>
      <button type="submit" name="decision" value="rejeter" disabled={enCours} className={`${styleBouton.danger} min-h-9 px-3 text-[13.5px]`}>
        Rejeter
      </button>
      {etat.erreur ? (
        <p role="alert" className="basis-full text-[13px] text-danger">
          {etat.erreur}
        </p>
      ) : null}
    </form>
  );
}
