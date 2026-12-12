import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { site } from "@/config/site";
import { formaterMontant } from "@/lib/format";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

export default function Conditions() {
  return (
    <PageLegale titre="Conditions d'utilisation">
      <section>
        <h2>Le service</h2>
        <p>
          {site.nom} aide les agences immobilières à suivre les loyers, relancer les locataires et informer les
          propriétaires. Un compte correspond à une agence.
        </p>
      </section>
      <section>
        <h2>Plans et prix</h2>
        <p>
          Plan {site.plans.gratuit.nom} : gratuit, jusqu&apos;à {site.plans.gratuit.limiteBiens} biens. Plan{" "}
          {site.plans.pro.nom} : {formaterMontant(site.plans.pro.prix)} par mois, jusqu&apos;à {site.plans.pro.limiteBiens}{" "}
          biens, sans engagement. Au-delà : sur devis.
        </p>
      </section>
      <section>
        <h2>Ce que fait l&apos;agence</h2>
        <p>
          L&apos;agence saisit des informations exactes, garde ses accès secrets et n&apos;utilise les relances WhatsApp
          que pour ses propres locataires, avec courtoisie.
        </p>
      </section>
      <section>
        <h2>Limites</h2>
        <p>
          {site.nom} n&apos;encaisse aucun loyer et n&apos;envoie aucun message à la place de l&apos;agence. Le service
          est fourni tel quel ; nous faisons de notre mieux pour qu&apos;il soit disponible et exact.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>{site.contact} · {site.adresse}</p>
      </section>
    </PageLegale>
  );
}
