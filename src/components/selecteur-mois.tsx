import Link from "next/link";
import { cleMois, decalerMois, formaterMois, moisCourant } from "@/lib/format";
import { IconeChevron } from "./icones";

export function SelecteurMois({ mois, base, extra }: { mois: string; base: string; extra?: string }) {
  const lien = (m: string) => `${base}?mois=${cleMois(m)}${extra ? `&${extra}` : ""}`;
  const estCourant = mois === moisCourant();
  const bouton =
    "flex size-11 items-center justify-center rounded-md border border-bordure-forte bg-surface text-texte hover:bg-surface-2";
  return (
    <div className="flex items-center gap-2">
      <Link href={lien(decalerMois(mois, -1))} className={bouton} aria-label="Mois précédent">
        <IconeChevron sens="g" />
      </Link>
      <p className="min-w-36 text-center text-sm font-medium capitalize" aria-live="polite">
        {formaterMois(mois)}
      </p>
      <Link href={lien(decalerMois(mois, 1))} className={bouton} aria-label="Mois suivant">
        <IconeChevron sens="d" />
      </Link>
      {!estCourant ? (
        <Link href={lien(moisCourant())} className="ml-1 rounded-md px-2 py-2 text-sm text-accent-texte hover:underline">
          Aujourd&apos;hui
        </Link>
      ) : null}
    </div>
  );
}
