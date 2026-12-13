import { formaterMontant } from "@/lib/format";
import type { Statut } from "@/lib/statuts";
import { IconeWhatsApp } from "./icones";
import { BadgeStatut } from "./ui";

/** Extrait réaliste de l'écran « Ce mois-ci » (données de l'exemple Mbote Immo, inventées). */
const lignes: { locataire: string; bien: string; quartier: string; du: number; reste: number; devise: string; statut: Statut; limite: string }[] = [
  { locataire: "Grâce Mbuyi", bien: "Villa Ma Campagne", quartier: "Ngaliema", du: 1500, reste: 1500, devise: "USD", statut: "en_retard", limite: "5 déc." },
  { locataire: "Sarah Lukusa", bien: "Magasin Kintambo", quartier: "Kintambo", du: 850000, reste: 850000, devise: "CDF", statut: "en_retard", limite: "10 déc." },
  { locataire: "Divine Nsimba", bien: "Appartement 7e rue", quartier: "Limete", du: 400, reste: 150, devise: "USD", statut: "partielle", limite: "28 déc." },
  { locataire: "Patience Mwamba", bien: "Villa Binza Pigeon", quartier: "Ngaliema", du: 1100, reste: 1100, devise: "USD", statut: "a_venir", limite: "20 déc." },
  { locataire: "Héritier Kalala", bien: "Résidence du Fleuve, appt 3B", quartier: "Gombe", du: 650, reste: 0, devise: "USD", statut: "payee", limite: "5 déc." },
];

export function RegistreDemo() {
  return (
    <figure
      className="overflow-hidden rounded-lg border border-bordure-forte bg-surface"
      aria-label="Exemple de l'écran Ce mois-ci : deux loyers en retard, un partiel, un à venir, un payé."
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-bordure px-4 py-4 sm:px-6">
        <div>
          <p className="text-sm text-texte-doux">Mbote Immo, Gombe</p>
          <p className="titre text-xl font-semibold">Décembre 2026</p>
        </div>
        <dl className="flex gap-6 text-sm sm:gap-10">
          <div>
            <dt className="text-texte-doux">Encaissé</dt>
            <dd className="chiffres font-semibold">{formaterMontant(2450)}</dd>
          </div>
          <div>
            <dt className="text-texte-doux">En retard</dt>
            <dd className="chiffres font-semibold text-danger">{formaterMontant(1500)} + {formaterMontant(850000, "CDF")}</dd>
          </div>
          <div className="hidden sm:block">
            <dt className="text-texte-doux">Réglés</dt>
            <dd className="chiffres font-semibold">1 sur 5</dd>
          </div>
        </dl>
      </div>
      <table className="w-full text-left text-sm">
        <thead className="hidden bg-surface-2 text-[13px] text-texte-doux md:table-header-group">
          <tr>
            <th className="px-6 py-2 font-medium">Locataire</th>
            <th className="py-2 font-medium">Bien</th>
            <th className="py-2 text-right font-medium">Reste dû</th>
            <th className="py-2 pl-6 font-medium">Statut</th>
            <th className="px-6 py-2"><span className="sr-only">Action</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-bordure">
          {lignes.map((l) => (
            <tr key={l.locataire} className="grid grid-cols-[1fr_auto] gap-x-3 px-4 py-3 md:table-row md:p-0">
              <td className="md:px-6 md:py-3">
                <span className="font-medium">{l.locataire}</span>
                <span className="block text-[13px] text-texte-doux md:hidden">{l.bien}</span>
              </td>
              <td className="hidden py-3 md:table-cell">
                {l.bien}
                <span className="text-texte-doux">, {l.quartier}</span>
              </td>
              <td className="chiffres text-right md:py-3">{l.reste ? formaterMontant(l.reste, l.devise) : "Soldé"}</td>
              <td className="md:py-3 md:pl-6">
                <BadgeStatut statut={l.statut} />
              </td>
              <td className="text-right md:px-6 md:py-3">
                {l.statut === "en_retard" ? (
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent-texte">
                    <IconeWhatsApp className="size-4" /> Relancer
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
