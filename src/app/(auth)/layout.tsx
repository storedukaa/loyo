import Image from "next/image";
import Link from "next/link";
import { EcranAccueil } from "@/components/ecran-accueil";
import { Logo } from "@/components/logo";
import { visuels } from "@/config/visuels";

export default function LayoutAuth({ children }: LayoutProps<"/">) {
  const photo = visuels.immeuble;
  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col items-center px-4 py-10 sm:py-16 lg:justify-center">
        <Link href="/" className="mb-8 flex min-h-11 items-center rounded-lg" aria-label="Loyo, retour à l'accueil">
          <Logo taille={28} />
        </Link>
        <main id="contenu" className="w-full max-w-sm">
          {children}
        </main>
      </div>
      <aside className="relative hidden p-3 lg:block" aria-label="Aperçu de Loyo">
        <div className="sticky top-3 h-[calc(100dvh-1.5rem)] overflow-hidden rounded-[28px] bg-encre">
          <Image src={photo.src} alt={photo.alt} fill sizes="50vw" className="object-cover" priority />
          <div className="absolute inset-x-8 bottom-8 xl:inset-x-12 xl:bottom-12">
            <EcranAccueil />
          </div>
        </div>
      </aside>
    </div>
  );
}
