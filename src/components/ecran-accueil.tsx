import { formaterMontant } from "@/lib/format";
import type { Statut } from "@/lib/statuts";
import { fenetresExemple } from "@/lib/exemple";
import { IconeWhatsApp } from "./icones";
import { BadgeStatut } from "./ui";

/** Couleur de chaque fenêtre de la mini-façade (mêmes règles que la grande). */
const vitre: Record<Statut, string> = {
  payee: "bg-succes-doux",
  partielle: "bg-alerte-doux",
  en_retard: "bg-danger",
  a_venir: "bg-accent-survol",
  libre: "border border-dashed border-surface/50",
};

/**
 * L'écran d'ouverture de l'accueil : un fragment de Loyo pour l'agence d'exemple Mbote Immo.
 * Tout est inventé, et dit comme tel.
 */
export function EcranAccueil() {
  return (
    <div className="ombre-scene overflow-hidden rounded-[22px] border border-bordure bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-bordure px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {/* La façade, en miniature : une fenêtre par bien. */}
          <div className="grid shrink-0 grid-cols-4 gap-[3px] rounded-md bg-accent p-1.5" aria-hidden="true">
            {fenetresExemple.map((f) => (
              <span key={f.id} className={`h-[7px] w-[9px] rounded-[2px] ${vitre[f.statut]}`} />
            ))}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">Mbote Immo</p>
            <p className="truncate text-[13px] text-texte-doux">12 biens, décembre 2026</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-texte-doux">Exemple</span>
      </div>

      <div className="grid grid-cols-3 gap-2 p-3 sm:gap-2.5 sm:p-4">
        <Tuile libelle="Encaissé" valeur={formaterMontant(7450)} detail="8 loyers sur 11" />
        <Tuile libelle="En retard" valeur="2 loyers" detail="Relance prête" ton="danger" />
        <Tuile libelle="À reverser" valeur={formaterMontant(6705)} detail="À 4 bailleurs" ton="encre" />
      </div>

      <ul className="mx-3 mb-3 divide-y divide-bordure overflow-hidden rounded-2xl border border-bordure sm:mx-4 sm:mb-4">
        <Ligne initiales="HK" nom="Héritier Kalala" detail="Appt 6A, M-Pesa, quittance n° 00128" montant={formaterMontant(650)} statut="payee" />
        <Ligne initiales="GM" nom="Grâce Mbuyi" detail="Appt 5A, à payer avant le 5" montant={formaterMontant(900)} statut="en_retard" />
        <li className="flex items-center justify-between gap-3 bg-accent-doux/70 px-3.5 py-3 sm:px-4">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">Reversement à J.-P. Mukendi, Paris</p>
            <p className="truncate text-[13px] text-texte-doux">3 biens, commission et gardien déduits</p>
          </div>
          <p className="chiffres titre shrink-0 font-semibold text-accent-texte">{formaterMontant(1530)}</p>
        </li>
      </ul>
    </div>
  );
}

function Tuile({ libelle, valeur, detail, ton }: { libelle: string; valeur: string; detail: string; ton?: "danger" | "encre" }) {
  const encre = ton === "encre";
  return (
    <div className={`min-w-0 rounded-xl p-2.5 sm:rounded-2xl sm:p-3.5 ${encre ? "bg-encre text-sur-encre" : "border border-bordure bg-fond"}`}>
      <p className={`truncate text-xs sm:text-[13px] ${encre ? "text-sur-encre-doux" : "text-texte-doux"}`}>{libelle}</p>
      <p className="chiffres titre mt-1 truncate text-[15px] font-semibold tracking-[-0.02em] sm:text-xl">{valeur}</p>
      <p
        className={`mt-0.5 truncate text-[11px] font-medium sm:text-xs ${
          encre ? "text-sur-encre-doux" : ton === "danger" ? "text-danger" : "text-succes"
        }`}
      >
        {detail}
      </p>
    </div>
  );
}

function Ligne({
  initiales,
  nom,
  detail,
  montant,
  statut,
}: {
  initiales: string;
  nom: string;
  detail: string;
  montant: string;
  statut: Statut;
}) {
  return (
    <li className="flex items-center gap-3 px-3.5 py-3 sm:px-4">
      <span
        aria-hidden="true"
        className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-texte-doux sm:flex"
      >
        {initiales}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{nom}</p>
        <p className="truncate text-[13px] text-texte-doux">{detail}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className="chiffres text-[15px] font-semibold">{montant}</p>
        <BadgeStatut statut={statut} />
      </div>
    </li>
  );
}

/** Vignette posée sur la photo : la quittance partie sur WhatsApp. */
export function VignetteQuittance() {
  return (
    <div className="ombre-douce flex items-center gap-3 rounded-2xl border border-bordure bg-surface px-3.5 py-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-succes-doux text-succes">
        <IconeWhatsApp className="size-[18px]" />
      </span>
      <div>
        <p className="text-sm font-semibold">Quittance n° 00128 envoyée</p>
        <p className="text-xs text-texte-doux">Lien vérifiable en ligne</p>
      </div>
    </div>
  );
}
