import { formaterMontant } from "@/lib/format";
import type { Statut } from "@/lib/statuts";
import { Symbole } from "./logo";
import { BadgeStatut } from "./ui";

/** Aperçu réaliste de l'écran « Ce mois-ci » sur téléphone (données d'exemple). */
const lignes: { nom: string; bien: string; reste: number; statut: Statut }[] = [
  { nom: "Mariam K.", bien: "Villa Riviera 3", reste: 450000, statut: "en_retard" },
  { nom: "Awa O.", bien: "Magasin Anoumabo", reste: 120000, statut: "en_retard" },
  { nom: "Fatou B.", bien: "Appt 8e tranche", reste: 80000, statut: "partielle" },
  { nom: "Didier N.", bien: "Duplex Palmeraie", reste: 400000, statut: "a_venir" },
  { nom: "Ibrahim T.", bien: "Les Palmiers A3", reste: 0, statut: "payee" },
];

export function ApercuTelephone() {
  return (
    <div
      className="mx-auto w-[300px] rounded-[2.4rem] border border-bordure-forte bg-surface p-2.5"
      role="img"
      aria-label="Aperçu de Loyo sur téléphone : 2 loyers en retard ce mois-ci, 1 partiel, 1 à venir, 1 payé."
    >
      <div className="overflow-hidden rounded-[1.9rem] border border-bordure bg-fond" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-bordure bg-surface px-4 py-3">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <Symbole taille={16} /> Loyo
          </span>
          <span className="text-[11px] text-texte-doux">Kaya Immo</span>
        </div>
        <div className="px-4 pt-4">
          <p className="text-[11px] text-texte-doux">Décembre</p>
          <p className="text-base font-semibold">Ce mois-ci</p>
          <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border border-bordure bg-surface">
            <div className="border-r border-bordure p-2.5">
              <p className="text-[10px] text-texte-doux">Encaissé</p>
              <p className="chiffres text-sm font-semibold">{formaterMontant(775000)}</p>
            </div>
            <div className="p-2.5">
              <p className="text-[10px] text-texte-doux">En retard</p>
              <p className="chiffres text-sm font-semibold text-danger">{formaterMontant(570000)}</p>
            </div>
          </div>
        </div>
        <ul className="mt-3 divide-y divide-bordure border-y border-bordure bg-surface">
          {lignes.map((l) => (
            <li key={l.nom} className="flex items-center justify-between gap-2 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{l.nom}</p>
                <p className="truncate text-[10px] text-texte-doux">{l.bien}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <BadgeStatut statut={l.statut} />
                {l.reste ? <p className="chiffres text-[10px] text-texte-doux">{formaterMontant(l.reste)}</p> : null}
              </div>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 px-4 py-3">
          <span className="flex-1 rounded-md border border-bordure-forte bg-surface py-2 text-center text-[11px] font-medium">Encaisser</span>
          <span className="flex-1 rounded-md bg-accent py-2 text-center text-[11px] font-medium text-sur-accent">Relancer</span>
        </div>
      </div>
    </div>
  );
}
