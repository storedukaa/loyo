import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { FormulaireLouer } from "@/components/formulaire-louer";
import { Carte, EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { aujourdhui } from "@/lib/format";
import { estUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "Mettre en location" };

export default async function PageLouer({ params }: PageProps<"/tableau-de-bord/biens/[id]/louer">) {
  const { id } = await params;
  if (!estUuid(id)) notFound();
  const { supabase } = await exigerUtilisateur();
  const [{ data: bien }, { data: locataires }, { data: bauxActifs }] = await Promise.all([
    supabase.from("biens").select("id, nom, quartier").eq("id", id).maybeSingle(),
    supabase.from("locataires").select("id, nom_complet").order("nom_complet"),
    supabase.from("baux").select("locataire_id").is("fin", null),
  ]);
  if (!bien) notFound();
  const { count } = await supabase.from("baux").select("id", { count: "exact", head: true }).eq("bien_id", id).is("fin", null);
  if (count) redirect(`/tableau-de-bord/biens/${id}`);
  const occupes = new Set((bauxActifs ?? []).map((b) => b.locataire_id));
  const libres = (locataires ?? []).filter((l) => !occupes.has(l.id));
  return (
    <div className="max-w-2xl">
      <EnTetePage titre="Mettre en location" description={`${bien.nom} · ${bien.quartier}`} />
      <Carte className="p-4 sm:p-6">
        <FormulaireLouer bienId={bien.id} locataires={libres} aujourdhui={aujourdhui()} />
      </Carte>
    </div>
  );
}
