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
          {site.nom} est un service de {site.editeur}, fondé par {site.responsable}. Société en cours d&apos;immatriculation au
          RCCM.<br />
          Siège : {site.adresse}<br />
          Contact : <a href={`mailto:${site.contact}`}>{site.contact}</a>
          <br />
          Directeur de la publication : {site.responsable}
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
