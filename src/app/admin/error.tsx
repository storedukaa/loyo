"use client";

import { useEffect } from "react";
import Link from "next/link";
import { styleBouton } from "@/components/ui";

/** Erreur : ce qui s'est passé, et quoi faire. */
export default function ErreurAdmin({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="rounded-xl border border-bordure bg-surface px-5 py-10 sm:px-8">
      <h2 className="text-lg font-semibold">Les données de l&apos;admin n&apos;ont pas pu être lues</h2>
      <p className="mt-2 max-w-lg text-[14px] text-texte-doux">
        La base n&apos;a pas répondu, ou ta session a expiré. Rien n&apos;a été modifié. Réessaie ; si l&apos;erreur revient,
        reconnecte-toi.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => retry()} className={styleBouton.principal}>
          Réessayer
        </button>
        <Link href="/connexion" className={styleBouton.secondaire}>
          Me reconnecter
        </Link>
      </div>
    </div>
  );
}
