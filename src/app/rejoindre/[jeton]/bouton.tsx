"use client";

import { useState, useTransition } from "react";
import { Message, styleBouton } from "@/components/ui";
import { rejoindre } from "./actions";

export function BoutonRejoindre({ jeton }: { jeton: string }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      {erreur ? <Message type="erreur">{erreur}</Message> : null}
      <button
        type="button"
        disabled={enCours}
        className={`${styleBouton.principal} self-start`}
        onClick={() =>
          demarrer(async () => {
            const r = await rejoindre(jeton);
            if (r?.erreur) setErreur(r.erreur);
          })
        }
      >
        {enCours ? "Un instant…" : "Rejoindre l'équipe"}
      </button>
    </div>
  );
}
