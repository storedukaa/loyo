import Link from "next/link";
import { Logo } from "@/components/logo";
import { LienBouton } from "@/components/ui";
import { site } from "@/config/site";

const liens = [
  { href: "/#produit", libelle: "Produit" },
  { href: "/#bailleurs", libelle: "Bailleurs" },
  { href: "/#securite", libelle: "Sécurité" },
  { href: "/tarifs", libelle: "Tarifs" },
] as const;

export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-bordure/80 bg-fond/85 backdrop-blur-md supports-[backdrop-filter]:bg-fond/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center rounded-lg" aria-label="Loyo, accueil">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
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
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-[15px] text-texte-doux transition-colors hover:text-texte"
            >
              Connexion
            </Link>
            <LienBouton href="/inscription" className="px-3.5 sm:px-4">
              <span className="sm:hidden">Essayer</span>
              <span className="hidden sm:inline">Essayer gratuitement</span>
            </LienBouton>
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
            <Lien href="/#bailleurs">Pour les bailleurs</Lien>
            <Lien href="/tarifs">Tarifs</Lien>
          </Colonne>
          <Colonne titre="Compte">
            <Lien href="/inscription">Créer un compte</Lien>
            <Lien href="/connexion">Connexion</Lien>
            <li>
              <a href={`mailto:${site.contact}`} className="hover:text-texte">
                Nous écrire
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
