import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Confidentialité" };

export default function Confidentialite() {
  return (
    <PageLegale titre="Politique de confidentialité">
      <p>Cette page explique quelles données {site.nom} conserve, pourquoi, et comment les protéger.</p>
      <section>
        <h2>Données conservées</h2>
        <p>
          Pour l&apos;agence : e-mail de connexion et nom de l&apos;agence. Pour son activité : propriétaires (nom, pays,
          téléphone, e-mail facultatif), biens, locataires (nom, téléphone), baux, échéances et paiements enregistrés par
          l&apos;agence.
        </p>
      </section>
      <section>
        <h2>Responsabilités</h2>
        <p>
          L&apos;agence décide des données qu&apos;elle saisit sur ses propriétaires et ses locataires : elle en est
          responsable et doit les en informer. {site.nom} les traite uniquement pour fournir le service.
        </p>
      </section>
      <section>
        <h2>Sécurité et isolement</h2>
        <p>
          Chaque agence ne voit que ses propres données : la base de données refuse tout accès ou lien vers les données
          d&apos;une autre agence. Les rapports des propriétaires sont accessibles par un lien secret, que l&apos;agence
          peut régénérer à tout moment. Ces pages ne sont pas indexées par les moteurs de recherche.
        </p>
      </section>
      <section>
        <h2>Hébergement et durée</h2>
        <p>
          Les données sont hébergées chez Supabase, à Paris. Elles sont conservées tant que le compte est actif, puis
          supprimées à la fermeture du compte.
        </p>
      </section>
      <section>
        <h2>Tes droits</h2>
        <p>
          Tu peux demander l&apos;accès, la correction ou la suppression de tes données en écrivant à {site.contact}.
          Le traitement de ces données respecte le Code du numérique de la République démocratique du Congo (2023).
        </p>
      </section>
    </PageLegale>
  );
}
