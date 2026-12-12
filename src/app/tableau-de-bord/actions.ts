"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";
import { aujourdhui, decalerMois, moisCourant } from "@/lib/format";
import { moyensPaiement, typesBien, type MoyenPaiement, type TypeBien } from "@/lib/statuts";
import {
  ErreursChamps,
  estUuid,
  lireChoix,
  lireDate,
  lireEmail,
  lireEntier,
  lireId,
  lireMontant,
  lireTelephone,
  lireTexte,
  messageErreurBase,
  type EtatFormulaire,
} from "@/lib/validation";

const TYPES = Object.keys(typesBien) as TypeBien[];
const MOYENS = Object.keys(moyensPaiement) as MoyenPaiement[];

function rafraichir() {
  revalidatePath("/tableau-de-bord", "layout");
}

// ─────────────────────────────────────────────────────────────
// Encaissements
// ─────────────────────────────────────────────────────────────
export async function encaisser(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const e = new ErreursChamps();
  const echeanceId = lireId(form, "echeance_id");
  const montant = lireMontant(form, "montant", e, "Montant");
  const payeLe = lireDate(form, "paye_le", e, { libelle: "Date" });
  const moyen = lireChoix(form, "moyen", e, { libelle: "Moyen", valeurs: MOYENS });
  const note = lireTexte(form, "note", e, { libelle: "Note", max: 200, requis: false, min: 1 });
  if (!echeanceId) return { erreur: "Échéance introuvable. Recharge la page." };
  if (!e.vide || !montant || !payeLe || !moyen) return e.etat();

  const { data: ech } = await supabase
    .from("vue_echeances")
    .select("id, reste_du")
    .eq("id", echeanceId)
    .maybeSingle();
  if (!ech) return { erreur: "Échéance introuvable. Recharge la page." };
  if ((ech.reste_du ?? 0) <= 0) return { erreur: "Ce loyer est déjà entièrement payé." };
  if (montant > (ech.reste_du ?? 0)) {
    e.ajouter("montant", "Montant : il dépasse le reste dû.");
    return e.etat();
  }
  if (payeLe > aujourdhui()) {
    e.ajouter("paye_le", "Date : elle ne peut pas être dans le futur.");
    return e.etat();
  }

  const { error } = await supabase
    .from("paiements_loyer")
    .insert({ echeance_id: echeanceId, montant, paye_le: payeLe, moyen, note });
  if (error) return { erreur: messageErreurBase(error.code, "L'encaissement n'a pas été enregistré. Réessaie.") };
  rafraichir();
  return { succes: "Encaissement enregistré." };
}

// ─────────────────────────────────────────────────────────────
// Propriétaires
// ─────────────────────────────────────────────────────────────
function lireProprietaire(form: FormData, e: ErreursChamps, prefixe = "") {
  return {
    nom_complet: lireTexte(form, `${prefixe}nom_complet`, e, { libelle: "Nom complet", max: 120 }),
    telephone: lireTelephone(form, `${prefixe}telephone`, e, { requis: false }),
    email: lireEmail(form, `${prefixe}email`, e, { requis: false }),
    pays: lireTexte(form, `${prefixe}pays`, e, { libelle: "Pays de résidence", max: 60 }),
  };
}

export async function creerProprietaire(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const e = new ErreursChamps();
  const p = lireProprietaire(form, e);
  if (!e.vide || !p.nom_complet || !p.pays) return e.etat();
  const { error } = await supabase
    .from("proprietaires")
    .insert({ nom_complet: p.nom_complet, telephone: p.telephone, email: p.email, pays: p.pays });
  if (error) return { erreur: messageErreurBase(error.code, "Le propriétaire n'a pas été ajouté. Réessaie.") };
  rafraichir();
  redirect("/tableau-de-bord/proprietaires");
}

export async function modifierProprietaire(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const id = lireId(form, "id");
  if (!id) return { erreur: "Propriétaire introuvable." };
  const e = new ErreursChamps();
  const p = lireProprietaire(form, e);
  if (!e.vide || !p.nom_complet || !p.pays) return e.etat();
  const { data, error } = await supabase
    .from("proprietaires")
    .update({ nom_complet: p.nom_complet, telephone: p.telephone, email: p.email, pays: p.pays })
    .eq("id", id)
    .select("id");
  if (error) return { erreur: messageErreurBase(error.code, "La modification n'a pas été enregistrée.") };
  if (!data?.length) return { erreur: "Propriétaire introuvable." };
  rafraichir();
  redirect("/tableau-de-bord/proprietaires");
}

export async function supprimerProprietaire(id: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  if (!estUuid(id)) return { erreur: "Propriétaire introuvable." };
  const { count } = await supabase
    .from("biens")
    .select("id", { count: "exact", head: true })
    .eq("proprietaire_id", id);
  if (count && count > 0)
    return { erreur: `Impossible : ce propriétaire a encore ${count} bien${count > 1 ? "s" : ""}. Supprime-les ou change leur propriétaire d'abord.` };
  const { error } = await supabase.from("proprietaires").delete().eq("id", id);
  if (error) return { erreur: messageErreurBase(error.code, "La suppression n'a pas abouti.") };
  rafraichir();
  return {};
}

/** Nouveau jeton : l'ancien lien cesse immédiatement de fonctionner. */
export async function regenererLien(id: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  if (!estUuid(id)) return { erreur: "Propriétaire introuvable." };
  const jeton = randomBytes(32).toString("hex");
  const { data, error } = await supabase
    .from("proprietaires")
    .update({ jeton_rapport: jeton })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) return { erreur: "Le lien n'a pas été régénéré. Réessaie." };
  rafraichir();
  return {};
}

// ─────────────────────────────────────────────────────────────
// Biens
// ─────────────────────────────────────────────────────────────
async function resoudreProprietaire(
  supabase: Awaited<ReturnType<typeof exigerUtilisateur>>["supabase"],
  form: FormData,
  e: ErreursChamps,
): Promise<string | null> {
  const choix = form.get("proprietaire_id");
  if (choix === "nouveau") {
    const p = lireProprietaire(form, e, "nouveau_");
    if (!e.vide || !p.nom_complet || !p.pays) return null;
    const { data, error } = await supabase
      .from("proprietaires")
      .insert({ nom_complet: p.nom_complet, telephone: p.telephone, email: p.email, pays: p.pays })
      .select("id")
      .single();
    if (error || !data) {
      e.ajouter("proprietaire_id", "Le nouveau propriétaire n'a pas pu être créé.");
      return null;
    }
    return data.id;
  }
  if (!estUuid(choix)) {
    e.ajouter("proprietaire_id", "Propriétaire : choisis-en un dans la liste.");
    return null;
  }
  return choix;
}

function lireBien(form: FormData, e: ErreursChamps) {
  return {
    nom: lireTexte(form, "nom", e, { libelle: "Nom du bien", max: 80 }),
    type: lireChoix(form, "type", e, { libelle: "Type", valeurs: TYPES }),
    quartier: lireTexte(form, "quartier", e, { libelle: "Quartier", max: 60 }),
    ville: lireTexte(form, "ville", e, { libelle: "Ville", max: 60 }),
    adresse: lireTexte(form, "adresse", e, { libelle: "Adresse", max: 200, requis: false }),
  };
}

export async function creerBien(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const { plan } = await lireProfil();
  const limite = planDe(plan).limiteBiens;
  const { count } = await supabase.from("biens").select("id", { count: "exact", head: true });
  if ((count ?? 0) >= limite)
    return {
      erreur: `Ton plan ${planDe(plan).nom} permet ${limite} biens. Passe au plan supérieur pour en ajouter.`,
    };

  const e = new ErreursChamps();
  const b = lireBien(form, e);
  if (!e.vide || !b.nom || !b.type || !b.quartier || !b.ville) return e.etat();
  const proprietaireId = await resoudreProprietaire(supabase, form, e);
  if (!e.vide || !proprietaireId) return e.etat();

  const { data, error } = await supabase
    .from("biens")
    .insert({ nom: b.nom, type: b.type, quartier: b.quartier, ville: b.ville, adresse: b.adresse, proprietaire_id: proprietaireId })
    .select("id")
    .single();
  if (error || !data) return { erreur: messageErreurBase(error?.code, "Le bien n'a pas été ajouté. Réessaie.") };
  rafraichir();
  redirect(`/tableau-de-bord/biens/${data.id}`);
}

export async function modifierBien(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const id = lireId(form, "id");
  if (!id) return { erreur: "Bien introuvable." };
  const e = new ErreursChamps();
  const b = lireBien(form, e);
  if (!e.vide || !b.nom || !b.type || !b.quartier || !b.ville) return e.etat();
  const proprietaireId = await resoudreProprietaire(supabase, form, e);
  if (!e.vide || !proprietaireId) return e.etat();
  const { data, error } = await supabase
    .from("biens")
    .update({ nom: b.nom, type: b.type, quartier: b.quartier, ville: b.ville, adresse: b.adresse, proprietaire_id: proprietaireId })
    .eq("id", id)
    .select("id");
  if (error) return { erreur: messageErreurBase(error.code, "La modification n'a pas été enregistrée.") };
  if (!data?.length) return { erreur: "Bien introuvable." };
  rafraichir();
  redirect(`/tableau-de-bord/biens/${id}`);
}

export async function supprimerBien(id: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  if (!estUuid(id)) return { erreur: "Bien introuvable." };
  const { count } = await supabase
    .from("baux")
    .select("id", { count: "exact", head: true })
    .eq("bien_id", id)
    .is("fin", null);
  if (count && count > 0) return { erreur: "Impossible : ce bien a un bail en cours. Termine le bail d'abord." };
  const { error } = await supabase.from("biens").delete().eq("id", id);
  if (error) return { erreur: messageErreurBase(error.code, "La suppression n'a pas abouti.") };
  rafraichir();
  redirect("/tableau-de-bord/biens");
}

// ─────────────────────────────────────────────────────────────
// Baux
// ─────────────────────────────────────────────────────────────
export async function mettreEnLocation(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const bienId = lireId(form, "bien_id");
  if (!bienId) return { erreur: "Bien introuvable." };
  const e = new ErreursChamps();
  const loyer = lireMontant(form, "loyer_mensuel", e, "Loyer mensuel");
  const jour = lireEntier(form, "jour_echeance", e, { libelle: "Jour d'échéance", min: 1, max: 28 });
  const debut = lireDate(form, "debut", e, { libelle: "Date de début" });

  const choix = form.get("locataire_id");
  let locataireId: string | null = null;
  let nouveau: { nom_complet: string; telephone: string } | null = null;
  if (choix === "nouveau") {
    const nom = lireTexte(form, "nouveau_nom_complet", e, { libelle: "Nom du locataire", max: 120 });
    const tel = lireTelephone(form, "nouveau_telephone", e, { requis: true });
    if (nom && tel) nouveau = { nom_complet: nom, telephone: tel };
  } else if (estUuid(choix)) {
    locataireId = choix;
  } else {
    e.ajouter("locataire_id", "Locataire : choisis-en un ou crée-le.");
  }
  if (!e.vide || !loyer || !jour || !debut) return e.etat();

  const { count } = await supabase
    .from("baux")
    .select("id", { count: "exact", head: true })
    .eq("bien_id", bienId)
    .is("fin", null);
  if (count && count > 0) return { erreur: "Ce bien a déjà un bail en cours." };

  if (nouveau) {
    const { data, error } = await supabase.from("locataires").insert(nouveau).select("id").single();
    if (error || !data) return { erreur: "Le locataire n'a pas pu être créé. Réessaie." };
    locataireId = data.id;
  }

  const { error } = await supabase.from("baux").insert({
    bien_id: bienId,
    locataire_id: locataireId!,
    loyer_mensuel: loyer,
    jour_echeance: jour,
    debut,
  });
  if (error) {
    if (error.code === "23503") return { erreur: "Ce bien ou ce locataire est introuvable." };
    return { erreur: messageErreurBase(error.code, "Le bail n'a pas été créé. Réessaie.") };
  }
  await supabase.rpc("generer_echeances", { p_mois: moisCourant() });
  rafraichir();
  redirect(`/tableau-de-bord/biens/${bienId}`);
}

export async function terminerBail(bailId: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  if (!estUuid(bailId)) return { erreur: "Bail introuvable." };
  const { data: bail } = await supabase.from("baux").select("debut").eq("id", bailId).is("fin", null).maybeSingle();
  if (!bail) return { erreur: "Ce bail est déjà terminé." };
  const jour = aujourdhui();
  const fin = bail.debut > jour ? bail.debut : jour;
  const { error } = await supabase.from("baux").update({ fin }).eq("id", bailId);
  if (error) return { erreur: messageErreurBase(error.code, "Le bail n'a pas été terminé. Réessaie.") };
  rafraichir();
  return {};
}

// ─────────────────────────────────────────────────────────────
// Locataires
// ─────────────────────────────────────────────────────────────
function lireLocataire(form: FormData, e: ErreursChamps) {
  return {
    nom_complet: lireTexte(form, "nom_complet", e, { libelle: "Nom complet", max: 120 }),
    telephone: lireTelephone(form, "telephone", e, { requis: true }),
  };
}

export async function creerLocataire(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const e = new ErreursChamps();
  const l = lireLocataire(form, e);
  if (!e.vide || !l.nom_complet || !l.telephone) return e.etat();
  const { error } = await supabase.from("locataires").insert({ nom_complet: l.nom_complet, telephone: l.telephone });
  if (error) return { erreur: messageErreurBase(error.code, "Le locataire n'a pas été ajouté. Réessaie.") };
  rafraichir();
  redirect("/tableau-de-bord/locataires");
}

export async function modifierLocataire(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerUtilisateur();
  const id = lireId(form, "id");
  if (!id) return { erreur: "Locataire introuvable." };
  const e = new ErreursChamps();
  const l = lireLocataire(form, e);
  if (!e.vide || !l.nom_complet || !l.telephone) return e.etat();
  const { data, error } = await supabase
    .from("locataires")
    .update({ nom_complet: l.nom_complet, telephone: l.telephone })
    .eq("id", id)
    .select("id");
  if (error) return { erreur: messageErreurBase(error.code, "La modification n'a pas été enregistrée.") };
  if (!data?.length) return { erreur: "Locataire introuvable." };
  rafraichir();
  redirect("/tableau-de-bord/locataires");
}

export async function supprimerLocataire(id: string): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  if (!estUuid(id)) return { erreur: "Locataire introuvable." };
  const { count } = await supabase
    .from("baux")
    .select("id", { count: "exact", head: true })
    .eq("locataire_id", id);
  if (count && count > 0)
    return { erreur: "Impossible : ce locataire a un bail (en cours ou passé). Son historique doit rester." };
  const { error } = await supabase.from("locataires").delete().eq("id", id);
  if (error) return { erreur: messageErreurBase(error.code, "La suppression n'a pas abouti.") };
  rafraichir();
  return {};
}

// ─────────────────────────────────────────────────────────────
// Agence
// ─────────────────────────────────────────────────────────────
export async function renommerAgence(_: EtatFormulaire, form: FormData): Promise<EtatFormulaire> {
  const { supabase, user } = await exigerUtilisateur();
  const e = new ErreursChamps();
  const nom = lireTexte(form, "nom_agence", e, { libelle: "Nom de l'agence", max: 80 });
  if (!e.vide || !nom) return e.etat();
  const { error } = await supabase.from("profils").update({ nom_agence: nom }).eq("user_id", user.id);
  if (error) return { erreur: "Le nom n'a pas été enregistré. Réessaie." };
  rafraichir();
  return { succes: "Nom de l'agence enregistré." };
}

// ─────────────────────────────────────────────────────────────
// Exemple Kaya Immo (données inventées, pour l'agence connectée uniquement)
// ─────────────────────────────────────────────────────────────
export async function chargerExempleKaya(): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  const { count } = await supabase.from("biens").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) return { erreur: "L'exemple ne se charge que sur une agence vide." };

  const echec = { erreur: "L'exemple n'a pas pu être chargé. Réessaie." };
  const mois0 = moisCourant();
  const mois1 = decalerMois(mois0, -1);
  const mois2 = decalerMois(mois0, -2);

  const { data: props, error: e1 } = await supabase
    .from("proprietaires")
    .insert([
      { nom_complet: "Konan Yao", telephone: "+2250700000101", pays: "Côte d'Ivoire" },
      { nom_complet: "Aminata Diabaté", telephone: "+33600000001", pays: "France" },
      { nom_complet: "Serge Kouadio", telephone: "+15140000001", pays: "Canada" },
    ])
    .select("id, nom_complet");
  if (e1 || !props) return echec;
  const prop = (nom: string) => props.find((p) => p.nom_complet === nom)!.id;

  const { data: biens, error: e2 } = await supabase
    .from("biens")
    .insert([
      { nom: "Résidence Les Palmiers, appt A3", quartier: "Cocody", type: "appartement", proprietaire_id: prop("Konan Yao") },
      { nom: "Villa Riviera 3", quartier: "Riviera", type: "villa", proprietaire_id: prop("Aminata Diabaté") },
      { nom: "Studio Zone 4", quartier: "Marcory", type: "studio", proprietaire_id: prop("Konan Yao") },
      { nom: "Appartement 8e tranche", quartier: "Angré", type: "appartement", proprietaire_id: prop("Serge Kouadio") },
      { nom: "Bureau rue du Commerce", quartier: "Plateau", type: "bureau", proprietaire_id: prop("Aminata Diabaté") },
      { nom: "Magasin Anoumabo", quartier: "Marcory", type: "magasin", proprietaire_id: prop("Konan Yao") },
      { nom: "Duplex Palmeraie", quartier: "Riviera", type: "villa", proprietaire_id: prop("Serge Kouadio") },
      { nom: "Studio Danga", quartier: "Cocody", type: "studio", proprietaire_id: prop("Aminata Diabaté") },
    ])
    .select("id, nom");
  if (e2 || !biens) return echec;
  const bien = (nom: string) => biens.find((b) => b.nom === nom)!.id;

  const { data: locs, error: e3 } = await supabase
    .from("locataires")
    .insert([
      { nom_complet: "Ibrahim Traoré", telephone: "+2250700000001" },
      { nom_complet: "Mariam Koné", telephone: "+2250700000002" },
      { nom_complet: "Jean-Marc Kouassi", telephone: "+2250700000003" },
      { nom_complet: "Fatou Bamba", telephone: "+2250700000004" },
      { nom_complet: "Ebène Conseil", telephone: "+2250700000005" },
      { nom_complet: "Awa Ouattara", telephone: "+2250700000006" },
      { nom_complet: "Didier N'Guessan", telephone: "+2250700000007" },
    ])
    .select("id, nom_complet");
  if (e3 || !locs) return echec;
  const loc = (nom: string) => locs.find((l) => l.nom_complet === nom)!.id;

  const debutAncien = decalerMois(mois0, -14);
  const baux = [
    { b: "Résidence Les Palmiers, appt A3", l: "Ibrahim Traoré", loyer: 250000, jour: 5 },
    { b: "Villa Riviera 3", l: "Mariam Koné", loyer: 450000, jour: 5 },
    { b: "Studio Zone 4", l: "Jean-Marc Kouassi", loyer: 75000, jour: 5 },
    { b: "Appartement 8e tranche", l: "Fatou Bamba", loyer: 180000, jour: 28 },
    { b: "Bureau rue du Commerce", l: "Ebène Conseil", loyer: 350000, jour: 5 },
    { b: "Magasin Anoumabo", l: "Awa Ouattara", loyer: 120000, jour: 10 },
    { b: "Duplex Palmeraie", l: "Didier N'Guessan", loyer: 400000, jour: 20 },
  ];
  const { error: e4 } = await supabase.from("baux").insert(
    baux.map((x) => ({
      bien_id: bien(x.b),
      locataire_id: loc(x.l),
      loyer_mensuel: x.loyer,
      jour_echeance: x.jour,
      debut: debutAncien,
    })),
  );
  if (e4) return echec;

  for (const m of [mois2, mois1, mois0]) {
    const { error } = await supabase.rpc("generer_echeances", { p_mois: m });
    if (error) return echec;
  }

  const { data: echeances, error: e5 } = await supabase
    .from("vue_echeances")
    .select("id, mois, montant_du, date_limite, locataire_nom")
    .in("mois", [mois2, mois1, mois0]);
  if (e5 || !echeances) return echec;

  const moyens: MoyenPaiement[] = ["mobile_money", "especes", "virement", "mobile_money"];
  const jourDuMois = Number(aujourdhui().slice(8, 10));
  const paiements: { echeance_id: string; montant: number; paye_le: string; moyen: MoyenPaiement; note?: string }[] = [];
  echeances.forEach((ech, i) => {
    if (!ech.id || !ech.montant_du || !ech.date_limite || !ech.mois) return;
    const avant = (decal: number) => {
      const d = new Date(`${ech.date_limite}T00:00:00Z`);
      d.setUTCDate(d.getUTCDate() + decal);
      const iso = d.toISOString().slice(0, 10);
      return iso > aujourdhui() ? aujourdhui() : iso;
    };
    if (ech.mois !== mois0) {
      paiements.push({ echeance_id: ech.id, montant: ech.montant_du, paye_le: avant((i % 4) - 2), moyen: moyens[i % 4] });
      return;
    }
    // Mois en cours : 3 payés, 1 partiel, 2 en retard, 1 à venir.
    const nom = ech.locataire_nom;
    if (nom === "Ibrahim Traoré" || nom === "Jean-Marc Kouassi" || nom === "Ebène Conseil") {
      const jour = Math.min(jourDuMois, 4);
      paiements.push({
        echeance_id: ech.id,
        montant: ech.montant_du,
        paye_le: `${mois0.slice(0, 8)}${String(Math.max(1, jour)).padStart(2, "0")}`,
        moyen: nom === "Ebène Conseil" ? "virement" : "mobile_money",
      });
    } else if (nom === "Fatou Bamba") {
      paiements.push({
        echeance_id: ech.id,
        montant: 100000,
        paye_le: `${mois0.slice(0, 8)}01`,
        moyen: "especes",
        note: "Reste promis pour la fin du mois",
      });
    }
  });
  if (paiements.length) {
    const { error } = await supabase.from("paiements_loyer").insert(paiements);
    if (error) return echec;
  }

  rafraichir();
  return {};
}
