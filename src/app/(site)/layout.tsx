/* eslint-disable @next/next/no-html-link-for-pages -- la vitrine recharge la page à chaque lien : un seul moteur scrollcraft par visite. */
import { Logo } from "@/components/logo";
import { styleBouton } from "@/components/ui";
import { SceneScrollcraft } from "@/components/scene-scrollcraft";
import { site } from "@/config/site";
import "./scrollcraft-loyo.css";

const liens = [
  { href: "/#produit", libelle: "Produit" },
  { href: "/#demo", libelle: "Exemple" },
  { href: "/tarifs", libelle: "Tarifs" },
] as const;

export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-40 bg-fond/85 backdrop-blur-md supports-[backdrop-filter]:bg-fond/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" className="flex min-h-11 items-center rounded-lg" aria-label="Loyo, accueil">
              <Logo />
            </a>
          </div>
          <nav aria-label="Principal" className="hidden items-center gap-0.5 md:flex">
            {liens.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-[15px] text-texte-doux transition-colors hover:text-texte"
              >
                {l.libelle}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <a
              href="/connexion"
              className="hidden min-h-11 items-center rounded-lg px-3 text-[15px] text-texte-doux transition-colors hover:text-texte sm:inline-flex"
            >
              Connexion
            </a>
            <a href="/inscription" className={`${styleBouton.principal} px-3.5 sm:px-4`}>
              Essai gratuit
            </a>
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
                  <a key={l.href} href={l.href} className="flex min-h-12 items-center rounded-xl px-3 text-[15px] hover:bg-surface-2">
                    {l.libelle}
                  </a>
                ))}
                <a href="/connexion" className="mt-1 flex min-h-12 items-center rounded-xl border-t border-bordure px-3 text-[15px] hover:bg-surface-2">
                  Connexion
                </a>
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main id="contenu" className="flex-1">
        <div id="scene">
          <span data-sc-progress aria-hidden="true" />
        {children}
        </div>
        <SceneScrollcraft />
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
            <Lien href="/#demo">Exemple</Lien>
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
      <a href={href} className="hover:text-texte">
        {children}
      </a>
    </li>
  );
}
