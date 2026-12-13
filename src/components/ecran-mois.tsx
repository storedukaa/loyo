"use client";

import { useState } from "react";
import { formaterMontant } from "@/lib/format";
import { libellesStatut, ordreStatut } from "@/lib/statuts";
import { Facade, type Fenetre } from "./facade";
import { IconeWhatsApp } from "./icones";

/** L'immeuble de l'exemple Mbote Immo (données inventées). */
const f = (
  id: string,
  bien: string,
  locataire: string | null,
  du: number,
  reste: number,
  statut: Fenetre["statut"],
  devise = "USD",
): Fenetre => ({ id, bien, locataire, du, reste, statut, devise });

export const fenetresExemple: Fenetre[] = [
  f("a1", "Appt 6A", "Héritier Kalala", 650, 0, "payee"),
  f("a2", "Appt 6B", "Ruth Kasongo", 650, 0, "payee"),
  f("a3", "Appt 5A", "Grâce Mbuyi", 900, 900, "en_retard"),
  f("b1", "Appt 5B", "Divine Nsimba", 400, 150, "partielle"),
  f("b2", "Appt 4A", "Michel Banza", 700, 0, "payee"),
  f("b3", "Appt 4B", null, 0, 0, "libre"),
  f("c1", "Appt 3A", "Patience Mwamba", 1100, 1100, "a_venir"),
  f("c2", "Appt 3B", "Sarah Lukusa", 850000, 850000, "en_retard", "CDF"),
  f("c3", "Appt 2A", "Joël Tshibanda", 600, 0, "payee"),
  f("d1", "Bureau 1A", "Kin Logistique", 1200, 0, "payee"),
  f("d2", "Bureau 1B", "Cabinet Lumbu", 1200, 0, "payee"),
  f("d3", "Local commercial", "Pharmacie du Fleuve", 1500, 0, "payee"),
];

/**
 * L'écran « Ce mois-ci » de Loyo, en démonstration : la façade et la liste des loyers,
 * triée par urgence. Toucher une fenêtre surligne la ligne, et inversement.
 */
export function EcranMois() {
  const [choisie, setChoisie] = useState<string | null>("a3");
  const occupes = fenetresExemple.filter((x) => x.statut !== "libre");
  const urgents = occupes
    .filter(
      (x) =>
        x.statut === "en_retard" ||
        x.statut === "partielle" ||
        x.statut === "a_venir",
    )
    .sort((a, b) => ordreStatut[a.statut] - ordreStatut[b.statut]);
  const regles = occupes.filter((x) => x.statut === "payee");
  const reglePlie = !regles.some((x) => x.id === choisie);

  return (
    <div className="overflow-hidden rounded-2xl border border-bordure bg-surface shadow-[0_40px_80px_-48px_rgb(16_25_21/0.45)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-bordure px-5 py-4 sm:px-7">
        <p className="titre text-lg font-semibold">Décembre 2026</p>
        <p className="text-[15px] text-texte-doux">
          <span className="font-semibold text-danger">2 loyers en retard</span>,
          à relancer aujourd&apos;hui
        </p>
      </div>

      <div className="grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
        <div className="border-b border-bordure bg-fond px-5 py-6 sm:px-7 md:border-r md:border-b-0">
          <div className="mx-auto max-w-[15rem] md:max-w-none">
            <Facade
              fenetres={fenetresExemple}
              enseigne="Mbote Immo"
              choisie={choisie}
              onChoisir={setChoisie}
              sansDetail
              allumage
            />
          </div>
        </div>

        <ul
          className="divide-y divide-bordure"
          aria-label="Loyers du mois, du plus urgent au réglé"
        >
          {urgents.map((x) => (
            <Ligne
              key={x.id}
              f={x}
              active={x.id === choisie}
              onChoisir={() => setChoisie(x.id)}
            />
          ))}
          {reglePlie ? (
            <li>
              <button
                type="button"
                onClick={() => setChoisie(regles[0]?.id ?? null)}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-5 text-left text-[15px] text-texte-doux hover:bg-surface-2 sm:px-7"
              >
                <span>
                  <span className="chiffres font-semibold text-texte">
                    {regles.length} loyers réglés
                  </span>
                  , quittances envoyées
                </span>
                <span className="text-sm font-medium text-accent-texte">
                  Voir
                </span>
              </button>
            </li>
          ) : (
            regles.map((x) => (
              <Ligne
                key={x.id}
                f={x}
                active={x.id === choisie}
                onChoisir={() => setChoisie(x.id)}
              />
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

function Ligne({
  f,
  active,
  onChoisir,
}: {
  f: Fenetre;
  active: boolean;
  onChoisir: () => void;
}) {
  const retard = f.statut === "en_retard";
  const [apercu, setApercu] = useState(false);
  return (
    <li
      className={`relative transition-colors ${active ? "bg-accent-doux/60" : ""}`}
    >
      {active ? (
        <span
          className="absolute inset-y-0 left-0 w-[3px] bg-accent"
          aria-hidden="true"
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 sm:px-7">
        <button
          type="button"
          onClick={onChoisir}
          aria-pressed={active}
          className="min-w-[10rem] flex-1 text-left"
        >
          <span className="block font-semibold">{f.locataire}</span>
          <span className="block text-sm text-texte-doux">
            {f.bien}, {libellesStatut[f.statut].toLowerCase()}
          </span>
        </button>
        <p
          className={`chiffres titre text-right font-semibold ${retard ? "text-lg text-danger" : "text-[15px]"}`}
        >
          {f.reste > 0
            ? formaterMontant(f.reste, f.devise)
            : formaterMontant(f.du, f.devise)}
        </p>
        {retard ? (
          <button
            type="button"
            onClick={() => {
              onChoisir();
              setApercu((v) => !v);
            }}
            aria-expanded={apercu}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-medium text-sur-accent transition-colors hover:bg-accent-survol"
          >
            <IconeWhatsApp className="size-4" /> Relancer
          </button>
        ) : null}
      </div>
      {retard && apercu ? (
        <div className="px-5 pb-5 sm:px-7">
          <div className="ml-auto max-w-sm rounded-2xl rounded-tr-sm bg-succes-doux px-4 py-3 text-[15px] leading-relaxed">
            <p>
              Bonjour {f.locataire?.split(" ")[0]}, votre loyer de décembre 2026
              (
              <span className="chiffres font-semibold">
                {formaterMontant(f.reste, f.devise)}
              </span>
              ) pour {f.bien} n&apos;est pas encore réglé. Merci de nous
              contacter. Mbote Immo
            </p>
          </div>
          <p className="mt-2 text-right text-[13px] text-texte-doux">
            Message prêt dans WhatsApp, tu n&apos;as qu&apos;à envoyer.
          </p>
        </div>
      ) : null}
    </li>
  );
}
