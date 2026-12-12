import type { Metadata } from "next";
import { FormulaireProprietaire } from "@/components/formulaires-personnes";
import { Carte, EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";

export const metadata: Metadata = { title: "Ajouter un propriétaire" };

export default async function PageNouveauProprietaire() {
  await exigerUtilisateur();
  return (
    <div className="max-w-xl">
      <EnTetePage titre="Ajouter un propriétaire" description="Un lien de rapport secret est créé pour lui automatiquement." />
      <Carte className="p-4 sm:p-6">
        <FormulaireProprietaire />
      </Carte>
    </div>
  );
}
