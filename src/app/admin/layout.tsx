import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftRight, LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { NavAdminLaterale, NavAdminOnglets } from "@/components/admin/navigation-admin";
import { Icone } from "@/components/admin/ui-admin";
import { exigerAdmin } from "@/lib/admin/garde";
import { deconnecter } from "@/app/(auth)/actions";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

function BadgeAdmin() {
  return (
    <span className="rounded-md bg-cuivre-doux px-1.5 py-0.5 text-[11.5px] leading-none font-semibold text-cuivre">Admin</span>
  );
}

/** Porte n° 2 : pas admin → 404 (la porte n° 1 est le proxy, la n° 3 chaque Server Action). */
export default async function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  const { user } = await exigerAdmin();
  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-bordure bg-surface px-3 py-5 md:flex">
        <Link href="/admin" className="mb-7 flex min-h-11 items-center gap-2.5 rounded-lg px-3">
          <Logo taille={24} />
          <BadgeAdmin />
        </Link>
        <NavAdminLaterale />
        <div className="mt-auto border-t border-bordure px-1 pt-3">
          <Link
            href="/tableau-de-bord"
            className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-[14px] text-texte-doux hover:bg-surface-2 hover:text-texte"
          >
            <Icone icone={ArrowLeftRight} /> Espace agence
          </Link>
          <form action={deconnecter}>
            <button
              type="submit"
              className="flex min-h-10 w-full items-center gap-3 rounded-lg px-2 text-[14px] text-texte-doux hover:bg-surface-2 hover:text-texte"
            >
              <Icone icone={LogOut} /> Se déconnecter
            </button>
          </form>
          <p className="mt-2 truncate px-2 text-[12.5px] text-texte-doux" title={user.email ?? undefined}>
            {user.email}
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-bordure bg-surface px-4 md:hidden">
          <Link href="/admin" className="flex min-h-11 items-center gap-2">
            <Logo taille={22} />
            <BadgeAdmin />
          </Link>
          <div className="flex items-center">
            <Link
              href="/tableau-de-bord"
              aria-label="Espace agence"
              className="flex size-11 items-center justify-center rounded-lg text-texte-doux hover:bg-surface-2"
            >
              <Icone icone={ArrowLeftRight} />
            </Link>
            <form action={deconnecter}>
              <button
                type="submit"
                aria-label="Se déconnecter"
                className="flex size-11 items-center justify-center rounded-lg text-texte-doux hover:bg-surface-2"
              >
                <Icone icone={LogOut} />
              </button>
            </form>
          </div>
        </header>
        <main id="contenu" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pt-9 md:pb-12">
          {children}
        </main>
      </div>
      <NavAdminOnglets />
    </div>
  );
}
