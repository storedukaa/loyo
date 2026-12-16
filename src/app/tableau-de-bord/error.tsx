"use client";

import { useEffect } from "react";
import Link from "next/link";
import { styleBouton } from "@/components/ui";

/** Erreur : un message clair et « Réessayer », jamais une page blanche. */
export default function Erreur({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="rounded-[20px] border border-bordure bg-surface px-6 py-12 sm:px-10">
      <h2 className="text-xl font-semibold">Cette page n&apos;a pas pu se charger</h2>
      <p className="mt-2 max-w-lg text-[15px] text-texte-doux">
        La connexion a peut-être coupé. Tes données sont à l&apos;abri : rien n&apos;a été perdu.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => retry()} className={styleBouton.principal}>
          Réessayer
        </button>
        <Link href="/tableau-de-bord" className={styleBouton.secondaire}>
          Revenir à Ce mois-ci
        </Link>
      </div>
    </div>
  );
}
