import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <PageLegale titre="Mentions légales">
      <section>
        <h2>Éditeur</h2>
        <p>
          {site.nom}, service édité par [À COMPLÉTER : raison sociale, forme juridique, capital].<br />
          Siège : {site.adresse}<br />
          RCCM : [À COMPLÉTER]<br />
          Contact : {site.contact}<br />
          Directeur de la publication : [À COMPLÉTER]
        </p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>
          Application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.<br />
          Base de données : Supabase Inc., serveurs situés à Paris (Union européenne).
        </p>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>Le nom {site.nom}, son logo et l&apos;interface du service sont protégés. Toute reproduction sans accord est interdite.</p>
      </section>
    </PageLegale>
  );
}
