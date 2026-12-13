import type { Metadata } from "next";
import Link from "next/link";
import { EnTetePage } from "@/components/ui";
import { exigerUtilisateur } from "@/lib/auth";
import { Importeur } from "./importeur";

export const metadata: Metadata = { title: "Importer un fichier" };

export default async function PageImport() {
  await exigerUtilisateur();
  return (
    <div className="max-w-3xl">
      <p className="mb-2 text-sm">
        <Link href="/tableau-de-bord/biens" className="text-texte-doux hover:text-texte hover:underline">
          ← Biens
        </Link>
      </p>
      <EnTetePage
        titre="Importer ton fichier Excel"
        description="Tes biens, tes bailleurs et tes baux en cours, en une fois. Rien n'est créé en double."
      />
      <Importeur />
    </div>
  );
}
