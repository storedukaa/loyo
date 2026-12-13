"use client";

import {
  creerLocataire,
  creerProprietaire,
  modifierLocataire,
  modifierProprietaire,
  renommerAgence,
} from "@/app/tableau-de-bord/actions";
import { BoutonEnvoi, Champ, Formulaire } from "./formulaire";
import { LienBouton } from "./ui";

export function FormulaireLocataire({ locataire }: { locataire?: { id: string; nom_complet: string; telephone: string } }) {
  return (
    <Formulaire action={locataire ? modifierLocataire : creerLocataire}>
      {locataire ? <input type="hidden" name="id" value={locataire.id} /> : null}
      <Champ nom="nom_complet" libelle="Nom complet" defaut={locataire?.nom_complet} placeholder="Grâce Mbuyi" requis />
      <Champ
        nom="telephone"
        libelle="Téléphone WhatsApp"
        type="tel"
        inputMode="tel"
        defaut={locataire?.telephone}
        placeholder="+243 812 345 678"
        aide="Format international. « 081 234 5678 » est compris comme un numéro congolais."
        requis
      />
      <div className="flex flex-wrap gap-2">
        <BoutonEnvoi enCours="Enregistrement…">{locataire ? "Enregistrer" : "Ajouter le locataire"}</BoutonEnvoi>
        <LienBouton href="/tableau-de-bord/locataires" variante="discret">
          Annuler
        </LienBouton>
      </div>
    </Formulaire>
  );
}

export function FormulaireProprietaire({
  proprietaire,
}: {
  proprietaire?: {
    id: string;
    nom_complet: string;
    telephone: string | null;
    email: string | null;
    pays: string;
    commission_pct: number;
  };
}) {
  return (
    <Formulaire action={proprietaire ? modifierProprietaire : creerProprietaire}>
      {proprietaire ? <input type="hidden" name="id" value={proprietaire.id} /> : null}
      <Champ nom="nom_complet" libelle="Nom complet" defaut={proprietaire?.nom_complet} placeholder="Jean-Pierre Mukendi" requis />
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ
          nom="telephone"
          libelle="Téléphone WhatsApp"
          type="tel"
          inputMode="tel"
          defaut={proprietaire?.telephone}
          placeholder="+32 470 12 34 56"
          aide="Format international, pour lui envoyer son rapport."
        />
        <Champ nom="pays" libelle="Pays de résidence" defaut={proprietaire?.pays ?? "République démocratique du Congo"} requis />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ nom="email" libelle="E-mail" type="email" inputMode="email" defaut={proprietaire?.email} />
        <Champ
          nom="commission_pct"
          libelle="Commission de l'agence (%)"
          inputMode="numeric"
          defaut={proprietaire ? Math.round(proprietaire.commission_pct) : 10}
          aide="Prélevée sur les loyers encaissés avant le reversement."
          requis
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <BoutonEnvoi enCours="Enregistrement…">{proprietaire ? "Enregistrer" : "Ajouter le bailleur"}</BoutonEnvoi>
        <LienBouton href="/tableau-de-bord/proprietaires" variante="discret">
          Annuler
        </LienBouton>
      </div>
    </Formulaire>
  );
}

export function FormulaireAgence({
  nomAgence,
  telephone,
  adresse,
  ville,
}: {
  nomAgence: string;
  telephone: string | null;
  adresse: string | null;
  ville: string;
}) {
  return (
    <Formulaire action={renommerAgence}>
      <Champ
        nom="nom_agence"
        libelle="Nom de l'agence"
        defaut={nomAgence}
        aide="Il signe tes relances WhatsApp, tes quittances et les rapports des bailleurs."
        requis
      />
      <Champ
        nom="telephone"
        libelle="Téléphone de l'agence"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        defaut={telephone}
        placeholder="+243 812 345 678"
        aide="Imprimé sur chaque quittance."
      />
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Champ nom="adresse" libelle="Adresse" defaut={adresse} placeholder="12, avenue du Commerce, Gombe" autoComplete="street-address" />
        <Champ nom="ville" libelle="Ville" defaut={ville} autoComplete="address-level2" requis />
      </div>
      <BoutonEnvoi enCours="Enregistrement…" className="self-start">
        Enregistrer
      </BoutonEnvoi>
    </Formulaire>
  );
}
