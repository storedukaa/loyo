"use client";

import { useState } from "react";
import { formaterMontant } from "@/lib/format";
import { libellesStatut, type Statut } from "@/lib/statuts";

export type Fenetre = {
  id: string;
  bien: string;
  locataire: string | null;
  reste: number;
  du: number;
  devise?: string | null;
  statut: Statut;
  lien?: string;
};

/** Couleur de chaque fenêtre selon le loyer du mois. */
const vitres: Record<Statut, string> = {
  payee: "bg-succes-doux border-surface",
  partielle: "bg-alerte-doux border-surface",
  en_retard: "bg-danger border-surface",
  a_venir: "bg-accent-survol border-surface/50",
  libre: "bg-transparent border-surface/40 border-dashed",
};

/** Pastilles de la légende, sur fond clair. */
export const pastilles: Record<Statut, string> = {
  payee: "bg-succes-doux border-succes",
  partielle: "bg-alerte-doux border-alerte",
  en_retard: "bg-danger border-danger",
  a_venir: "bg-accent-survol border-accent-survol",
  libre: "bg-surface border-bordure-forte border-dashed",
};

const pluriels: Record<Statut, string> = {
  payee: "payés",
  partielle: "partiels",
  en_retard: "en retard",
  a_venir: "à venir",
  libre: "libres",
};

const ordreLegende: Statut[] = [
  "payee",
  "partielle",
  "en_retard",
  "a_venir",
  "libre",
];

/**
 * La façade : l'immeuble de l'agence, une fenêtre par bien, colorée selon le loyer du mois.
 * On touche une fenêtre pour lire le détail.
 */
export function Facade({
  fenetres,
  enseigne,
  colonnes = 3,
  taille = "normale",
  allumage = false,
  choisie: choisieControlee,
  onChoisir,
  sansDetail = false,
}: {
  fenetres: Fenetre[];
  enseigne: string;
  colonnes?: number;
  taille?: "normale" | "compacte";
  /** Les fenêtres s'allument une à une au chargement (accueil seulement). */
  allumage?: boolean;
  /** Sélection contrôlée par le parent (écran du mois sur l'accueil). */
  choisie?: string | null;
  onChoisir?: (id: string) => void;
  /** Masque la fiche et la légende (le parent les affiche). */
  sansDetail?: boolean;
}) {
  const premiere =
    fenetres.find((f) => f.statut === "en_retard") ?? fenetres[0];
  const [choisieInterne, setChoisieInterne] = useState<string | null>(
    premiere?.id ?? null,
  );
  const choisie =
    choisieControlee !== undefined ? choisieControlee : choisieInterne;
  const setChoisie = (id: string) =>
    onChoisir ? onChoisir(id) : setChoisieInterne(id);
  const active = fenetres.find((f) => f.id === choisie) ?? null;

  // Les étages se remplissent par le haut, le rez-de-chaussée reste pour la porte.
  const etages: Fenetre[][] = [];
  for (let i = 0; i < fenetres.length; i += colonnes)
    etages.push(fenetres.slice(i, i + colonnes));

  const compte = (s: Statut) => fenetres.filter((f) => f.statut === s).length;
  const compacte = taille === "compacte";

  return (
    <div
      className={`grid gap-6 ${compacte ? "sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start" : ""}`}
    >
      <div
        className={`mx-auto w-full ${compacte ? "sm:w-[min(100%,26rem)]" : "max-w-[19rem]"}`}
      >
        <div className="relative rounded-[22px] bg-accent px-4 pt-5 pb-4 shadow-[0_24px_48px_-28px_rgb(11_92_70/0.7)] sm:px-5">
          <ul
            className={`grid ${compacte ? "gap-x-2 gap-y-3" : "gap-x-3 gap-y-3.5"}`}
            style={{
              gridTemplateColumns: `repeat(${colonnes}, minmax(0, 1fr))`,
            }}
            aria-label={`Façade de ${enseigne}, une fenêtre par bien`}
          >
            {etages.flat().map((f, i) => {
              const selectionnee = f.id === choisie;
              return (
                <li key={f.id} className="flex">
                  <button
                    type="button"
                    onClick={() => setChoisie(f.id)}
                    aria-pressed={selectionnee}
                    aria-label={`${f.bien} : ${libellesStatut[f.statut]}`}
                    style={
                      allumage
                        ? { animationDelay: `${150 + i * 70}ms` }
                        : undefined
                    }
                    className={`${allumage ? "fenetre-allumage " : ""}relative flex min-h-11 w-full flex-col rounded-md border-2 transition-transform hover:-translate-y-px ${compacte ? "aspect-[4/5]" : "aspect-[5/4]"} ${vitres[f.statut]} ${
                      selectionnee
                        ? "outline-2 outline-offset-[3px] outline-cuivre-vif"
                        : ""
                    }`}
                  />
                </li>
              );
            })}
          </ul>
          {/* Rez-de-chaussée : enseigne et porte */}
          <div className="mt-5 flex items-end justify-between gap-3 border-t border-surface/25 pt-3">
            <p className="titre truncate pb-1 text-sm font-semibold text-sur-accent">
              {enseigne}
            </p>
            <div
              className="h-11 w-8 shrink-0 rounded-t-md bg-cuivre-vif"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {sansDetail ? null : (
        <div
          className={`min-w-0 ${compacte ? "" : "mx-auto w-full max-w-[19rem]"}`}
        >
          {active ? (
            <div
              className="rounded-xl border border-bordure bg-surface p-4 shadow-[0_1px_2px_rgb(16_25_21/0.04)]"
              aria-live="polite"
            >
              {active.locataire ? (
                <p className="text-sm text-texte-doux">{active.bien}</p>
              ) : null}
              <p className="titre mt-0.5 text-lg font-semibold">
                {active.locataire ??
                  (active.statut === "libre"
                    ? `${active.bien}, libre`
                    : active.bien)}
              </p>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-[15px]">{libellesStatut[active.statut]}</p>
                {active.statut !== "libre" ? (
                  <p className="chiffres text-[15px]">
                    {active.reste > 0 ? (
                      <>
                        Reste{" "}
                        <span className="font-semibold">
                          {formaterMontant(
                            active.reste,
                            active.devise ?? "USD",
                          )}
                        </span>
                      </>
                    ) : (
                      <>
                        Réglé,{" "}
                        {formaterMontant(active.du, active.devise ?? "USD")}
                      </>
                    )}
                  </p>
                ) : null}
              </div>
              {active.lien ? (
                <a
                  href={active.lien}
                  className="mt-3 inline-flex min-h-11 items-center text-[15px] font-medium text-accent-texte underline-offset-4 hover:underline"
                >
                  Ouvrir la fiche du bien
                </a>
              ) : null}
            </div>
          ) : null}
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-texte-doux">
            {ordreLegende
              .filter((s) => compte(s) > 0)
              .map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <span
                    className={`size-3 rounded-[3px] border-2 ${pastilles[s]}`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="chiffres font-medium text-texte">
                      {compte(s)}
                    </span>{" "}
                    {compte(s) > 1
                      ? pluriels[s]
                      : libellesStatut[s].toLowerCase()}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
