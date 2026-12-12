import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormulaireBien } from "@/components/formulaire-bien";
import { Carte, EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { estUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Modifier le bien" };

export default async function PageModifierBien({ params }: PageProps<"/tableau-de-bord/biens/[id]/modifier">) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const [{ data: bien }, { data: proprietaires }] = await Promise.all([
    supabase.from("biens").select("id, nom, type, quartier, ville, adresse, proprietaire_id").eq("id", id).maybeSingle(),
    supabase.from("proprietaires").select("id, nom_complet").order("nom_complet"),
  ]);
  if (!bien) notFound();
  return (
    <div className="max-w-2xl">
      <EnTetePage titre="Modifier le bien" description={bien.nom} />
      <Carte className="p-4 sm:p-6">
        <FormulaireBien bien={bien} proprietaires={proprietaires ?? []} />
      </Carte>
    </div>
  );
}
