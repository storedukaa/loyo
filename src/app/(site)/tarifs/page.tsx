import type { Metadata } from "next";
import { Faq } from "@/components/faq";
import { GrilleTarifs } from "@/components/grille-tarifs";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Loyo est gratuit jusqu'à 5 biens. Le plan Agence coûte 49 USD par mois jusqu'à 60 biens, sans engagement.",
};

export default function PageTarifs() {
  return (
    <section data-sc-act="flow" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
      <h1 className="titre max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-6xl">
        Un prix fixe, en dollars. Tu commences gratuitement.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-texte-doux">
        Pas de frais d&apos;installation, pas d&apos;engagement, pas de commission sur tes loyers. Tu changes de plan quand ton portefeuille grandit.
      </p>
      <div data-sc-in className="mt-10">
        <GrilleTarifs />
      </div>
      <p className="mt-6 max-w-2xl text-sm text-texte-doux">
        Tu règles l&apos;abonnement en M-Pesa, Orange Money, Airtel Money ou par carte. Ton plan est activé dès réception du paiement.
      </p>
      <div data-sc-in className="mt-16 grid gap-10 md:grid-cols-[1fr_2fr]">
        <h2 className="titre text-3xl font-semibold tracking-[-0.03em]">Questions fréquentes</h2>
        <Faq />
      </div>
    </section>
  );
}
