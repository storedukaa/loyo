import Link from "next/link";
import { Logo } from "@/components/logo";
import { LienBouton } from "@/components/ui";
import { site } from "@/config/site";

export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-bordure bg-fond/95 backdrop-blur supports-[backdrop-filter]:bg-fond/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="rounded-md" aria-label="Loyo, accueil">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
            <Link href="/tarifs" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-texte-doux hover:text-texte sm:inline-flex">
              Tarifs
            </Link>
            <Link href="/connexion" className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-texte-doux hover:text-texte">
              Connexion
            </Link>
            <LienBouton href="/inscription">Essayer</LienBouton>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-bordure">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-[2fr_1fr_1fr] sm:px-6">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-texte-doux">{site.slogan}. Fait pour les agences d&apos;Abidjan, de Douala et de Kinshasa.</p>
          </div>
          <div>
            <p className="font-medium">Produit</p>
            <ul className="mt-3 flex flex-col gap-2 text-texte-doux">
              <li><Link href="/tarifs" className="hover:text-texte">Tarifs</Link></li>
              <li><Link href="/inscription" className="hover:text-texte">Créer un compte</Link></li>
              <li><Link href="/connexion" className="hover:text-texte">Connexion</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium">Légal</p>
            <ul className="mt-3 flex flex-col gap-2 text-texte-doux">
              <li><Link href="/mentions-legales" className="hover:text-texte">Mentions légales</Link></li>
              <li><Link href="/confidentialite" className="hover:text-texte">Confidentialité</Link></li>
              <li><Link href="/conditions" className="hover:text-texte">Conditions d&apos;utilisation</Link></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto max-w-6xl border-t border-bordure px-4 py-6 text-xs text-texte-doux sm:px-6">
          © {new Date().getFullYear()} {site.nom} · {site.pays} · Contact : {site.contact}
        </div>
      </footer>
    </>
  );
}
