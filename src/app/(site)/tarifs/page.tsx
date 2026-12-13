import type { Metadata } from "next";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Loyo est gratuit jusqu'à 5 biens. Le plan Agence coûte 49 USD par mois jusqu'à 60 biens, sans engagement.",
};

export default function PageTarifs() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Tarifs</h1>
      <p className="mt-3 max-w-2xl text-lg text-texte-doux">
        Un prix fixe par mois, en dollars américains, payable aussi en mobile money. Pas de frais cachés, pas d&apos;engagement.
      </p>
      <div className="mt-10">
        <GrilleTarifs />
      </div>
      <p className="mt-6 text-sm text-texte-doux">
        Le paiement de l&apos;abonnement en ligne arrive bientôt. En attendant, contacte-nous pour activer le plan Agence.
      </p>
      <div className="mt-16 grid gap-10 md:grid-cols-[1fr_2fr]">
        <h2 className="text-2xl font-semibold tracking-tight">Questions fréquentes</h2>
        <Faq />
      </div>
    </div>
  );
}
