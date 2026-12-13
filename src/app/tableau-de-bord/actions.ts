"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { planDe } from "@/config/site";
import { aujourdhui, decalerMois, moisCourant } from "@/lib/format";
import { FIN_DOLLAR_CASH, moyensPaiement, typesBien, type MoyenPaiement, type TypeBien } from "@/lib/statuts";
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
  if (moyen === "especes_usd" && payeLe >= FIN_DOLLAR_CASH) {
    return {
      erreur:
        "Depuis le 9 avril 2027, la Banque centrale interdit les paiements en espèces en dollars. Choisis le mobile money, un virement ou des espèces en CDF.",
    };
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
  const devise = lireChoix(form, "devise", e, { libelle: "Devise", valeurs: ["USD", "CDF"] as const });
  const garantieSaisie = String(form.get("garantie_montant") ?? "").trim() !== "";
  const garantie = garantieSaisie ? lireMontant(form, "garantie_montant", e, "Garantie locative") : null;
  const garantieRecue = garantieSaisie ? lireDate(form, "garantie_recue_le", e, { libelle: "Garantie reçue le" }) : null;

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
  if (!e.vide || !loyer || !jour || !debut || !devise) return e.etat();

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
    devise,
    garantie_montant: garantie,
    garantie_recue_le: garantieRecue,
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
// Exemple Mbote Immo, Kinshasa (données inventées, pour l'agence connectée uniquement)
// ─────────────────────────────────────────────────────────────
export async function chargerExemple(): Promise<{ erreur?: string }> {
  const { supabase } = await exigerUtilisateur();
  const { count } = await supabase.from("biens").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) return { erreur: "L'exemple ne se charge que sur une agence vide." };

  const echec = { erreur: "L'exemple n'a pas pu être chargé. Réessaie." };
  const mois0 = moisCourant();
  const mois1 = decalerMois(mois0, -1);
  const mois2 = decalerMois(mois0, -2);

  // Une agence de Kinshasa : bailleurs à Bruxelles, Johannesburg et Kinshasa, loyers surtout en dollars.
  const { data: props, error: e1 } = await supabase
    .from("proprietaires")
    .insert([
      { nom_complet: "Jean-Pierre Mukendi", telephone: "+32470000001", pays: "Belgique" },
      { nom_complet: "Christine Kabamba", telephone: "+27820000001", pays: "Afrique du Sud" },
      { nom_complet: "Patrick Ilunga", telephone: "+243810000101", pays: "République démocratique du Congo" },
    ])
    .select("id, nom_complet");
  if (e1 || !props) return echec;
  const prop = (nom: string) => props.find((p) => p.nom_complet === nom)!.id;

  const { data: biens, error: e2 } = await supabase
    .from("biens")
    .insert([
      { nom: "Résidence du Fleuve, appt 3B", quartier: "Gombe", type: "appartement", proprietaire_id: prop("Jean-Pierre Mukendi") },
      { nom: "Villa Ma Campagne", quartier: "Ngaliema", type: "villa", proprietaire_id: prop("Christine Kabamba") },
      { nom: "Studio Lemba Super", quartier: "Lemba", type: "studio", proprietaire_id: prop("Patrick Ilunga") },
      { nom: "Appartement 7e rue", quartier: "Limete", type: "appartement", proprietaire_id: prop("Patrick Ilunga") },
      { nom: "Bureau boulevard du 30 Juin", quartier: "Gombe", type: "bureau", proprietaire_id: prop("Jean-Pierre Mukendi") },
      { nom: "Magasin Kintambo Magasin", quartier: "Kintambo", type: "magasin", proprietaire_id: prop("Patrick Ilunga") },
      { nom: "Villa Binza Pigeon", quartier: "Ngaliema", type: "villa", proprietaire_id: prop("Christine Kabamba") },
      { nom: "Studio Bandal", quartier: "Bandalungwa", type: "studio", proprietaire_id: prop("Jean-Pierre Mukendi") },
    ])
    .select("id, nom");
  if (e2 || !biens) return echec;
  const bien = (nom: string) => biens.find((b) => b.nom === nom)!.id;

  const { data: locs, error: e3 } = await supabase
    .from("locataires")
    .insert([
      { nom_complet: "Héritier Kalala", telephone: "+243810000001" },
      { nom_complet: "Grâce Mbuyi", telephone: "+243810000002" },
      { nom_complet: "Joël Tshibanda", telephone: "+243810000003" },
      { nom_complet: "Divine Nsimba", telephone: "+243810000004" },
      { nom_complet: "Kin Logistique SARL", telephone: "+243810000005" },
      { nom_complet: "Sarah Lukusa", telephone: "+243810000006" },
      { nom_complet: "Patience Mwamba", telephone: "+243810000007" },
    ])
    .select("id, nom_complet");
  if (e3 || !locs) return echec;
  const loc = (nom: string) => locs.find((l) => l.nom_complet === nom)!.id;

  const debutAncien = decalerMois(mois0, -14);
  const baux: { b: string; l: string; loyer: number; jour: number; devise: "USD" | "CDF"; garantie: number }[] = [
    { b: "Résidence du Fleuve, appt 3B", l: "Héritier Kalala", loyer: 650, jour: 5, devise: "USD", garantie: 1950 },
    { b: "Villa Ma Campagne", l: "Grâce Mbuyi", loyer: 1500, jour: 5, devise: "USD", garantie: 4500 },
    { b: "Studio Lemba Super", l: "Joël Tshibanda", loyer: 250, jour: 5, devise: "USD", garantie: 2500 },
    { b: "Appartement 7e rue", l: "Divine Nsimba", loyer: 400, jour: 28, devise: "USD", garantie: 1200 },
    { b: "Bureau boulevard du 30 Juin", l: "Kin Logistique SARL", loyer: 1200, jour: 5, devise: "USD", garantie: 7200 },
    { b: "Magasin Kintambo Magasin", l: "Sarah Lukusa", loyer: 850000, jour: 10, devise: "CDF", garantie: 5100000 },
    { b: "Villa Binza Pigeon", l: "Patience Mwamba", loyer: 1100, jour: 20, devise: "USD", garantie: 3300 },
  ];
  const { error: e4 } = await supabase.from("baux").insert(
    baux.map((x) => ({
      bien_id: bien(x.b),
      locataire_id: loc(x.l),
      loyer_mensuel: x.loyer,
      jour_echeance: x.jour,
      debut: debutAncien,
      devise: x.devise,
      garantie_montant: x.garantie,
      garantie_recue_le: debutAncien,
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

  const moyens: MoyenPaiement[] = ["m_pesa", "orange_money", "virement", "airtel_money"];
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
    if (nom === "Héritier Kalala" || nom === "Joël Tshibanda" || nom === "Kin Logistique SARL") {
      const jour = Math.min(jourDuMois, 4);
      paiements.push({
        echeance_id: ech.id,
        montant: ech.montant_du,
        paye_le: `${mois0.slice(0, 8)}${String(Math.max(1, jour)).padStart(2, "0")}`,
        moyen: nom === "Kin Logistique SARL" ? "virement" : "m_pesa",
      });
    } else if (nom === "Divine Nsimba") {
      paiements.push({
        echeance_id: ech.id,
        montant: 250,
        paye_le: `${mois0.slice(0, 8)}01`,
        moyen: "orange_money",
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
