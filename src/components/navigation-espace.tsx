"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconeBiens, IconeLocataires, IconeMois, IconeProprietaires } from "./icones";

const onglets = [
  { href: "/tableau-de-bord", libelle: "Ce mois-ci", Icone: IconeMois },
  { href: "/tableau-de-bord/biens", libelle: "Biens", Icone: IconeBiens },
  { href: "/tableau-de-bord/locataires", libelle: "Locataires", Icone: IconeLocataires },
  { href: "/tableau-de-bord/proprietaires", libelle: "Bailleurs", Icone: IconeProprietaires },
] as const;

function estActif(chemin: string, href: string) {
  return href === "/tableau-de-bord" ? chemin === href : chemin.startsWith(href);
}

/** Barre latérale (ordinateur). */
export function NavLaterale() {
  const chemin = usePathname();
  return (
    <nav aria-label="Espace agence" className="flex flex-col gap-1">
      {onglets.map(({ href, libelle, Icone }) => {
        const actif = estActif(chemin, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={actif ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors ${
              actif
                ? "bg-accent-doux font-medium text-accent-texte"
                : "text-texte-doux hover:bg-surface-2 hover:text-texte"
            }`}
          >
            <Icone />
            {libelle}
          </Link>
        );
      })}
    </nav>
  );
}

/** Barre d'onglets en bas (téléphone). */
export function NavOnglets() {
  const chemin = usePathname();
  return (
    <nav
      aria-label="Espace agence"
      className="ne-pas-imprimer fixed inset-x-0 bottom-0 z-20 border-t border-bordure bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {onglets.map(({ href, libelle, Icone }) => {
          const actif = estActif(chemin, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium ${
                  actif ? "text-accent-texte" : "text-texte-doux"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${actif ? "bg-accent-doux" : ""}`}
                >
                  <Icone />
                </span>
                {libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
