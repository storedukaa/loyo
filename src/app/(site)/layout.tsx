import Link from "next/link";
import { Logo } from "@/components/logo";
import { IconeGarantie } from "@/components/icones";
import { LienBouton } from "@/components/ui";
import { site } from "@/config/site";

const liens = [
  { href: "/#produit", libelle: "Produit" },
  { href: "/#conformite", libelle: "Conformité 2027" },
  { href: "/#bailleurs", libelle: "Bailleurs" },
  { href: "/tarifs", libelle: "Tarifs" },
] as const;

export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* Bandeau : la seule échéance qui compte cette année. */}
      <div className="bg-accent-doux text-accent-texte">
        <Link
          href="/#conformite"
          className="mx-auto flex min-h-10 max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-[13px] leading-snug font-medium sm:text-sm"
        >
          <IconeGarantie className="size-4 shrink-0" />
          <span>
            9 avril 2027 : fin des paiements en dollars cash.
            <span className="hidden sm:inline"> Loyo trace déjà le moyen de chaque paiement.</span>{" "}
            <span className="underline underline-offset-4">Ce qui change</span>
          </span>
        </Link>
      </div>

      <header className="sticky top-0 z-40 border-b border-bordure/80 bg-surface/85 backdrop-blur-md supports-[backdrop-filter]:bg-surface/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex min-h-11 items-center rounded-lg" aria-label="Loyo, accueil">
              <Logo />
            </Link>
            <span className="hidden rounded-full border border-bordure bg-fond px-2.5 py-1 text-xs text-texte-doux lg:inline">
              Kinshasa, Lubumbashi, Kolwezi
            </span>
          </div>
          <nav aria-label="Principal" className="hidden items-center gap-0.5 md:flex">
            {liens.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-[15px] text-texte-doux transition-colors hover:text-texte"
              >
                {l.libelle}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/connexion"
              className="hidden min-h-11 items-center rounded-lg px-3 text-[15px] text-texte-doux transition-colors hover:text-texte sm:inline-flex"
            >
              Connexion
            </Link>
            <LienBouton href="/inscription" className="px-3.5 sm:px-4">
              Essai gratuit
            </LienBouton>
            {/* Menu du téléphone : sans JavaScript. */}
            <details className="group relative md:hidden">
              <summary
                aria-label="Ouvrir le menu"
                className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-texte hover:bg-surface-2 [&::-webkit-details-marker]:hidden"
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 8h16M4 16h16" className="group-open:hidden" />
                  <path d="m6 6 12 12M18 6 6 18" className="hidden group-open:block" />
                </svg>
              </summary>
              <nav
                aria-label="Menu"
                className="ombre-douce absolute right-0 mt-2 flex w-64 flex-col rounded-2xl border border-bordure bg-surface p-2"
              >
                {liens.map((l) => (
                  <Link key={l.href} href={l.href} className="flex min-h-12 items-center rounded-xl px-3 text-[15px] hover:bg-surface-2">
                    {l.libelle}
                  </Link>
                ))}
                <Link href="/connexion" className="mt-1 flex min-h-12 items-center rounded-xl border-t border-bordure px-3 text-[15px] hover:bg-surface-2">
                  Connexion
                </Link>
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-bordure bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs leading-relaxed text-texte-doux">
              Le registre des loyers des agences immobilières de Kinshasa, Lubumbashi et Kolwezi.
            </p>
          </div>
          <Colonne titre="Produit">
            <Lien href="/#produit">Fonctionnalités</Lien>
            <Lien href="/#conformite">Conformité 2027</Lien>
            <Lien href="/#bailleurs">Pour les bailleurs</Lien>
            <Lien href="/tarifs">Tarifs</Lien>
          </Colonne>
          <Colonne titre="Compte">
            <Lien href="/inscription">Créer un compte</Lien>
            <Lien href="/connexion">Connexion</Lien>
            <li>
              <a href={`mailto:${site.contact}`} className="hover:text-texte">
                Écrire au fondateur
              </a>
            </li>
          </Colonne>
          <Colonne titre="Légal">
            <Lien href="/mentions-legales">Mentions légales</Lien>
            <Lien href="/confidentialite">Confidentialité</Lien>
            <Lien href="/conditions">Conditions d&apos;utilisation</Lien>
          </Colonne>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 border-t border-bordure px-4 py-6 text-xs text-texte-doux sm:px-6">
          <p>
            © {new Date().getFullYear()} {site.nom}, édité par {site.editeur}. {site.adresse}.
          </p>
          <p>Données hébergées en Europe, à Paris.</p>
        </div>
      </footer>
    </>
  );
}

function Colonne({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-medium">{titre}</p>
      <ul className="mt-4 flex flex-col gap-2.5 text-texte-doux">{children}</ul>
    </div>
  );
}

function Lien({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href as never} className="hover:text-texte">
        {children}
      </Link>
    </li>
  );
}
