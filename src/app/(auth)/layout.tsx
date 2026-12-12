import Link from "next/link";
import { Logo } from "@/components/logo";

export default function LayoutAuth({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10 sm:py-16">
      <Link href="/" className="mb-8 rounded-md" aria-label="Loyo, retour à l'accueil">
        <Logo taille={28} />
      </Link>
      <main className="w-full max-w-sm">{children}</main>
    </div>
  );
}
