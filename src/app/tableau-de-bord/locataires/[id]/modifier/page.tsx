import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormulaireLocataire } from "@/components/formulaires-personnes";
import { Carte, EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { estUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Modifier le locataire" };

export default async function PageModifierLocataire({ params }: PageProps<"/tableau-de-bord/locataires/[id]/modifier">) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const { data } = await supabase.from("locataires").select("id, nom_complet, telephone").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="max-w-xl">
      <EnTetePage titre="Modifier le locataire" description={data.nom_complet} />
      <Carte className="p-4 sm:p-6">
        <FormulaireLocataire locataire={data} />
      </Carte>
    </div>
  );
}
