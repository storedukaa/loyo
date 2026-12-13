import Image from "next/image";
import Link from "next/link";
import { FacadeDemo } from "@/components/facade-demo";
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
        <main id="contenu" className="w-full max-w-sm">{children}</main>
      </div>
      <aside className="relative hidden border-l border-bordure bg-accent-doux lg:block" aria-label="Aperçu de Loyo">
        {photo ? (
          <Image src={photo.src} alt={photo.alt} fill sizes="50vw" className="object-cover" priority />
        ) : (
          <div className="sticky top-0 flex min-h-dvh flex-col justify-center px-12 py-16 xl:px-20">
            <p className="titre max-w-md text-3xl leading-tight font-semibold">Chaque bien est une fenêtre. Chaque fenêtre dit où en est le loyer.</p>
            <div className="mt-10 max-w-lg">
              <FacadeDemo />
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
