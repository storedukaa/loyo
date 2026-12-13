import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavLaterale, NavOnglets } from "@/components/navigation-espace";
import { IconeSortie } from "@/components/icones";
import { lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";
import { deconnecter } from "@/app/(auth)/actions";

export default async function LayoutEspace({ children }: LayoutProps<"/tableau-de-bord">) {
  const { nomAgence, plan } = await lireProfil();
  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="ne-pas-imprimer sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-bordure bg-surface px-3 py-5 md:flex">
        <Link href="/tableau-de-bord" className="mb-8 flex min-h-11 items-center rounded-lg px-3">
          <Logo />
        </Link>
        <NavLaterale />
        <div className="mt-auto border-t border-bordure px-3 pt-4">
          <Link
            href="/tableau-de-bord/equipe"
            className="-mx-2 mb-2 flex min-h-11 items-center rounded-lg px-2 text-sm text-texte-doux hover:bg-surface-2 hover:text-texte"
          >
            Équipe et journal
          </Link>
          <Link
            href="/tableau-de-bord/agence"
            className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-2"
          >
            <span
              aria-hidden
              className="titre flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-sur-accent"
            >
              {nomAgence.trim().charAt(0).toUpperCase() || "L"}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{nomAgence}</span>
              <span className="block text-xs text-texte-doux">Plan {planDe(plan).nom}</span>
            </span>
          </Link>
          <form action={deconnecter} className="mt-3">
            <button
              type="submit"
              className="-mx-2 flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-texte-doux hover:bg-surface-2 hover:text-texte"
            >
              <IconeSortie /> Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="ne-pas-imprimer sticky top-0 z-10 flex h-14 items-center justify-between border-b border-bordure bg-surface/90 px-4 backdrop-blur-md md:hidden">
          <Link href="/tableau-de-bord" className="flex min-h-11 items-center rounded-lg">
            <Logo taille={22} />
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/tableau-de-bord/agence"
              className="flex min-h-11 max-w-40 items-center rounded-lg px-2 text-sm text-texte-doux"
            >
              <span className="truncate">{nomAgence}</span>
            </Link>
            <form action={deconnecter}>
              <button
                type="submit"
                aria-label="Se déconnecter"
                className="flex size-11 items-center justify-center rounded-lg text-texte-doux hover:bg-surface-2"
              >
                <IconeSortie />
              </button>
            </form>
          </div>
        </header>
        <main id="contenu" className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pt-10 md:pb-12">{children}</main>
      </div>
      <NavOnglets />
    </div>
  );
}
