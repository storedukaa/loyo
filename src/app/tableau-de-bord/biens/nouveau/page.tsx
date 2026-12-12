import type { Metadata } from "next";
import { FormulaireBien } from "@/components/formulaire-bien";
import { Carte, EnTetePage, LienBouton, Message } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";

export const metadata: Metadata = { title: "Ajouter un bien" };

export default async function PageNouveauBien() {
  const { supabase } = await exigerUtilisateur();
  const { plan } = await lireProfil();
  const [{ data: proprietaires }, { count }] = await Promise.all([
    supabase.from("proprietaires").select("id, nom_complet").order("nom_complet"),
    supabase.from("biens").select("id", { count: "exact", head: true }),
  ]);
  const limite = planDe(plan).limiteBiens;
  const plein = (count ?? 0) >= limite;
  return (
    <div className="max-w-2xl">
      <EnTetePage titre="Ajouter un bien" description="Un logement, un magasin ou un bureau que ton agence gère." />
      {plein ? (
        <div className="flex flex-col gap-4">
          <Message type="info">
            Ton plan {planDe(plan).nom} permet {limite} biens et tu les as atteints. Passe au plan supérieur pour en ajouter.
          </Message>
          <LienBouton href="/tarifs" variante="secondaire" className="self-start">
            Voir les tarifs
          </LienBouton>
        </div>
      ) : (
        <Carte className="p-4 sm:p-6">
          <FormulaireBien proprietaires={proprietaires ?? []} />
        </Carte>
      )}
    </div>
  );
}
