"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gauge, ReceiptText, RefreshCcw, ScrollText, Users } from "lucide-react";
import { Icone } from "./ui-admin";

const onglets = [
  { href: "/admin", libelle: "Vue d'ensemble", court: "Aperçu", icone: Gauge },
  { href: "/admin/utilisateurs", libelle: "Clients", court: "Clients", icone: Users },
  { href: "/admin/abonnements", libelle: "Abonnements", court: "Abonnés", icone: RefreshCcw },
  { href: "/admin/paiements", libelle: "Paiements", court: "Paiements", icone: ReceiptText },
  { href: "/admin/journal", libelle: "Journal", court: "Journal", icone: ScrollText },
] as const;

function estActif(chemin: string, href: string) {
  return href === "/admin" ? chemin === href : chemin.startsWith(href);
}

export function NavAdminLaterale() {
  const chemin = usePathname();
  return (
    <nav aria-label="Espace admin" className="flex flex-col gap-0.5">
      {onglets.map(({ href, libelle, icone }) => {
        const actif = estActif(chemin, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={actif ? "page" : undefined}
            className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-[14px] transition-colors ${
              actif ? "bg-accent-doux font-medium text-accent-texte" : "text-texte-doux hover:bg-surface-2 hover:text-texte"
            }`}
          >
            <Icone icone={icone} />
            {libelle}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavAdminOnglets() {
  const chemin = usePathname();
  return (
    <nav
      aria-label="Espace admin"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-bordure bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {onglets.map(({ href, court, icone }) => {
          const actif = estActif(chemin, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  actif ? "text-accent-texte" : "text-texte-doux"
                }`}
              >
                <span className={`flex h-7 w-11 items-center justify-center rounded-full ${actif ? "bg-accent-doux" : ""}`}>
                  <Icone icone={icone} />
                </span>
                {court}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
