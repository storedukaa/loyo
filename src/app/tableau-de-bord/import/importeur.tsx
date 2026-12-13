"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Message, styleBouton } from "@/components/ui";
import { COLONNES, lireTableau, MODELE_CSV, type Colonne } from "@/lib/import";
import { importer, type RapportImport } from "./actions";

const APERCU: Colonne[] = ["bien", "quartier", "bailleur", "locataire", "loyer", "devise"];

export function Importeur() {
  const [texte, setTexte] = useState("");
  const [rapport, setRapport] = useState<RapportImport | null>(null);
  const [enCours, demarrer] = useTransition();
  const lecture = useMemo(() => lireTableau(texte), [texte]);
  const pret = lecture.lignes.length > 0 && lecture.manquantes.length === 0;

  async function lireFichier(f: File | undefined) {
    if (!f) return;
    if (f.size > 1_000_000) {
      setRapport({ erreur: "Fichier trop lourd : 1 Mo au maximum." });
      return;
    }
    setRapport(null);
    setTexte(await f.text());
  }

  const modele = `data:text/csv;charset=utf-8,${encodeURIComponent(`﻿${MODELE_CSV}`)}`;

  return (
    <div className="flex flex-col gap-6">
      <ol className="flex flex-col gap-2 text-[15px]">
        <li>
          <span className="font-medium">1.</span> Ouvre ton fichier Excel, sélectionne le tableau avec sa ligne de titres, et copie-le.
        </li>
        <li>
          <span className="font-medium">2.</span> Colle-le ci-dessous, ou choisis un fichier CSV.
        </li>
        <li>
          <span className="font-medium">3.</span> Vérifie l&apos;aperçu, puis importe.
        </li>
      </ol>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="tableau" className="text-sm font-medium">
          Ton tableau
        </label>
        <textarea
          id="tableau"
          name="tableau"
          rows={8}
          value={texte}
          onChange={(e) => {
            setTexte(e.target.value);
            setRapport(null);
          }}
          spellCheck={false}
          autoComplete="off"
          placeholder={"Bien\tQuartier\tBailleur\tLocataire\tTéléphone du locataire\tLoyer\nStudio Lemba\tLemba\tPatrick Ilunga\tJoël Tshibanda\t081 234 5678\t250 $"}
          className="w-full rounded-lg border border-bordure-forte bg-surface p-3 font-mono text-sm text-texte placeholder:text-texte-doux"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label className={`${styleBouton.secondaire} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-focus`}>
            <input
              type="file"
              accept=".csv,.tsv,.txt,text/csv,text/plain"
              className="sr-only"
              onChange={(e) => lireFichier(e.target.files?.[0])}
            />
            Choisir un fichier CSV
          </label>
          <a href={modele} download="modele-loyo.csv" className={styleBouton.discret}>
            Télécharger le modèle
          </a>
        </div>
      </div>

      <details className="rounded-lg border border-bordure bg-surface p-4 text-sm">
        <summary className="cursor-pointer font-medium">Les colonnes reconnues</summary>
        <ul className="mt-3 grid gap-1 sm:grid-cols-2">
          {(Object.keys(COLONNES) as Colonne[]).map((c) => (
            <li key={c}>
              {COLONNES[c].libelle}
              {COLONNES[c].requis ? <span className="text-texte-doux"> (obligatoire)</span> : null}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-texte-doux">
          Une ligne sans locataire crée un bien libre. Avec un locataire, il faut son téléphone et le loyer. Devise : USD par
          défaut, CDF si la colonne ou le montant l&apos;indique (« 850 000 FC »).
        </p>
      </details>

      {texte.trim() && lecture.manquantes.length ? (
        <Message type="erreur">
          Colonnes introuvables : {lecture.manquantes.map((c) => COLONNES[c].libelle).join(", ")}. Vérifie la ligne de titres.
        </Message>
      ) : null}

      {lecture.lignes.length ? (
        <section aria-labelledby="titre-apercu">
          <h2 id="titre-apercu" className="mb-2 text-base font-semibold">
            Aperçu : {lecture.lignes.length} ligne{lecture.lignes.length > 1 ? "s" : ""}
          </h2>
          {lecture.colonnesIgnorees.length ? (
            <p className="mb-2 text-sm text-texte-doux">Colonnes ignorées : {lecture.colonnesIgnorees.join(", ")}.</p>
          ) : null}
          <div className="overflow-x-auto rounded-lg border border-bordure bg-surface">
            <table className="w-full min-w-[36rem] text-sm">
              <thead className="bg-surface-2 text-left text-xs text-texte-doux">
                <tr>
                  {APERCU.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 font-medium">
                      {COLONNES[c].libelle}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {lecture.lignes.slice(0, 20).map((l, i) => (
                  <tr key={i}>
                    {APERCU.map((c) => (
                      <td key={c} className="max-w-48 truncate px-3 py-2">
                        {l[c] ?? <span className="text-texte-doux">–</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {lecture.lignes.length > 20 ? (
            <p className="mt-2 text-sm text-texte-doux">Et {lecture.lignes.length - 20} autres lignes.</p>
          ) : null}
        </section>
      ) : null}

      {rapport?.erreur ? <Message type="erreur">{rapport.erreur}</Message> : null}
      {rapport && !rapport.erreur ? (
        <div aria-live="polite" className="flex flex-col gap-3">
          <Message type={rapport.refusees?.length ? "info" : "succes"}>
            {rapport.biens} bien{(rapport.biens ?? 0) > 1 ? "s" : ""} et {rapport.baux} bail{(rapport.baux ?? 0) > 1 ? "x" : ""} importés,{" "}
            {rapport.bailleurs} bailleur{(rapport.bailleurs ?? 0) > 1 ? "s" : ""} et {rapport.locataires} locataire
            {(rapport.locataires ?? 0) > 1 ? "s" : ""} créés.
          </Message>
          {rapport.refusees?.length ? (
            <div className="rounded-lg border border-alerte bg-alerte-doux p-4 text-sm">
              <p className="font-medium">
                {rapport.refusees.length} ligne{rapport.refusees.length > 1 ? "s" : ""} non importée
                {rapport.refusees.length > 1 ? "s" : ""}. Corrige-les dans ton tableau et recolle-les seules.
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {rapport.refusees.map((r) => (
                  <li key={r.ligne}>
                    Ligne {r.ligne} : {r.raison}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <Link href="/tableau-de-bord/biens" className={`${styleBouton.secondaire} self-start`}>
            Voir mes biens
          </Link>
        </div>
      ) : null}

      <button
        type="button"
        disabled={!pret || enCours}
        onClick={() =>
          demarrer(async () => {
            setRapport(await importer(lecture.lignes));
          })
        }
        className={`${styleBouton.principal} self-start disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {enCours
          ? "Import en cours…"
          : `Importer ${lecture.lignes.length || ""} ligne${lecture.lignes.length > 1 ? "s" : ""}`.replace("  ", " ")}
      </button>
    </div>
  );
}
