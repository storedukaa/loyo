import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormulaireProprietaire } from "@/components/formulaires-personnes";
import { Carte, EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { estUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Modifier le propriétaire" };

export default async function PageModifierProprietaire({ params }: PageProps<"/tableau-de-bord/proprietaires/[id]/modifier">) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const { data } = await supabase
    .from("proprietaires")
    .select("id, nom_complet, telephone, email, pays")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  return (
    <div className="max-w-xl">
      <EnTetePage titre="Modifier le propriétaire" description={data.nom_complet} />
      <Carte className="p-4 sm:p-6">
        <FormulaireProprietaire proprietaire={data} />
      </Carte>
    </div>
  );
}
