"use client";

import { useState, useTransition } from "react";
import { styleBouton } from "./ui";

/** Bouton qui demande confirmation avant d'appeler une Server Action. */
export function BoutonConfirmer({
  action,
  question,
  children,
  variante = "danger",
  className,
}: {
  action: () => Promise<{ erreur?: string } | void>;
  question?: string;
  children: React.ReactNode;
  variante?: keyof typeof styleBouton;
  className?: string;
}) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        disabled={enCours}
        className={`${styleBouton[variante]} ${className ?? ""}`}
        onClick={() => {
          if (question && !window.confirm(question)) return;
          setErreur(null);
          demarrer(async () => {
            const r = await action();
            if (r && r.erreur) setErreur(r.erreur);
          });
        }}
      >
        {enCours ? "Un instant…" : children}
      </button>
      {erreur ? (
        <p role="alert" className="text-sm text-danger">
          {erreur}
        </p>
      ) : null}
    </div>
  );
}

/** Copie un texte dans le presse-papiers. */
export function BoutonCopier({ texte, libelle = "Copier le lien du rapport" }: { texte: string; libelle?: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <button
      type="button"
      className={styleBouton.secondaire}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texte);
          setCopie(true);
          setTimeout(() => setCopie(false), 2000);
        } catch {
          window.prompt("Copie ce lien :", texte);
        }
      }}
    >
      <span aria-live="polite">{copie ? "Lien copié" : libelle}</span>
    </button>
  );
}

/** Ouvre la fenêtre d'impression (ou d'enregistrement en PDF) du navigateur. */
export function BoutonImprimer({ libelle = "Imprimer ou enregistrer en PDF" }: { libelle?: string }) {
  return (
    <button type="button" className={styleBouton.secondaire} onClick={() => window.print()}>
      {libelle}
    </button>
  );
}
