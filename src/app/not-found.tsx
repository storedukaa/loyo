import Link from "next/link";
import { Logo } from "@/components/logo";

export default function Introuvable() {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <Logo taille={28} />
      <h1 className="mt-8 text-xl font-semibold">Page introuvable</h1>
      <p className="mt-2 text-sm text-texte-doux">Cette page n&apos;existe pas ou n&apos;est plus disponible.</p>
      <Link href="/" className="mt-6 text-sm font-medium text-accent-texte hover:underline">
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
