import type { Metadata } from "next";
import { FormulaireLocataire } from "@/components/formulaires-personnes";
import { Carte, EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";

export const metadata: Metadata = { title: "Ajouter un locataire" };

export default async function PageNouveauLocataire() {
  await exigerUtilisateur();
  return (
    <div className="max-w-xl">
      <EnTetePage titre="Ajouter un locataire" />
      <Carte className="p-4 sm:p-6">
        <FormulaireLocataire />
      </Carte>
    </div>
  );
}
