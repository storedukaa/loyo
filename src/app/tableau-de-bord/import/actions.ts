"use server";

import { revalidatePath } from "next/cache";
import { planDe } from "@/config/site";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { moisCourant } from "@/lib/format";
import {
  COLONNES,
  type Colonne,
  lireDateLibre,
  lireDeviseLibre,
  lireNombreLibre,
  lireTypeLibre,
  MAX_LIGNES,
  type LigneImport,
} from "@/lib/import";
import { normaliserTelephone } from "@/lib/validation";

export type RapportImport = {
  erreur?: string;
  biens?: number;
  baux?: number;
  bailleurs?: number;
  locataires?: number;
  refusees?: { ligne: number; raison: string }[];
};

const texte = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");

/** Importe des biens (et leurs baux en cours) depuis un tableau. Chaque ligne est revalidée ici. */
export async function importer(lignesBrutes: LigneImport[]): Promise<RapportImport> {
  const { supabase } = await exigerUtilisateur();
  if (!Array.isArray(lignesBrutes) || lignesBrutes.length === 0) return { erreur: "Le tableau est vide." };
  if (lignesBrutes.length > MAX_LIGNES) return { erreur: `${MAX_LIGNES} lignes au maximum par import.` };

  const { plan } = await lireProfil();
  const limite = planDe(plan).limiteBiens;
  const [{ count }, { data: bailleursExistants }, { data: locatairesExistants }, { data: biensExistants }] =
    await Promise.all([
      supabase.from("biens").select("id", { count: "exact", head: true }),
      supabase.from("proprietaires").select("id, nom_complet"),
      supabase.from("locataires").select("id, telephone"),
      supabase.from("biens").select("nom"),
    ]);
  let place = limite - (count ?? 0);

  const cle = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const bailleurs = new Map((bailleursExistants ?? []).map((b) => [cle(b.nom_complet), b.id]));
  const locataires = new Map((locatairesExistants ?? []).map((l) => [l.telephone, l.id]));
  const nomsBiens = new Set((biensExistants ?? []).map((b) => cle(b.nom)));
  const rapport: Required<Omit<RapportImport, "erreur">> = { biens: 0, baux: 0, bailleurs: 0, locataires: 0, refusees: [] };
  const refuser = (ligne: number, raison: string) => rapport.refusees.push({ ligne, raison });

  // Ne garde que des textes, sur les colonnes connues : rien d'autre n'atteint la base.
  const propres: LigneImport[] = lignesBrutes.map((l) => {
    const o: LigneImport = {};
    if (l && typeof l === "object")
      for (const c of Object.keys(COLONNES) as Colonne[]) {
        const v = (l as Record<string, unknown>)[c];
        if (typeof v === "string" && v.trim()) o[c] = v.slice(0, 200);
      }
    return o;
  });

  for (const [i, brute] of propres.entries()) {
    const n = i + 2; // ligne 1 = en-têtes
    const nom = texte(brute.bien, 80);
    const quartier = texte(brute.quartier, 60);
    const ville = texte(brute.ville, 60) || "Kinshasa";
    const nomBailleur = texte(brute.bailleur, 120);
    if (nom.length < 2) { refuser(n, "Nom du bien manquant."); continue; }
    if (quartier.length < 2) { refuser(n, "Quartier manquant."); continue; }
    if (nomBailleur.length < 2) { refuser(n, "Bailleur manquant."); continue; }
    if (nomsBiens.has(cle(nom))) { refuser(n, `« ${nom} » existe déjà.`); continue; }
    if (place <= 0) { refuser(n, `Limite de ${limite} biens de ton plan atteinte.`); continue; }

    // Locataire et bail : facultatifs, mais complets s'ils sont donnés.
    const nomLocataire = texte(brute.locataire, 120);
    let bail: null | { telephone: string; loyer: number; devise: "USD" | "CDF"; jour: number; debut: string; garantie: number | null } = null;
    if (nomLocataire) {
      const telephone = normaliserTelephone(texte(brute.telephone_locataire, 30));
      const loyer = lireNombreLibre(brute.loyer);
      const jour = brute.jour ? Number(texte(brute.jour, 2)) : 5;
      const debut = brute.debut ? lireDateLibre(brute.debut) : moisCourant();
      const garantie = brute.garantie ? lireNombreLibre(brute.garantie) : null;
      if (nomLocataire.length < 2) { refuser(n, "Nom du locataire trop court."); continue; }
      if (!telephone) { refuser(n, "Téléphone du locataire manquant ou invalide."); continue; }
      if (!loyer || loyer > 100_000_000) { refuser(n, "Loyer manquant ou invalide."); continue; }
      if (!Number.isInteger(jour) || jour < 1 || jour > 28) { refuser(n, "Jour d'échéance : entre 1 et 28."); continue; }
      if (!debut) { refuser(n, "Début du bail : date invalide (jj/mm/aaaa)."); continue; }
      if (brute.garantie && garantie === null) { refuser(n, "Garantie : montant invalide."); continue; }
      bail = { telephone, loyer, devise: lireDeviseLibre(brute.devise, brute.loyer), jour, debut, garantie };
    }

    // Bailleur : retrouvé par son nom, sinon créé.
    let bailleurId = bailleurs.get(cle(nomBailleur));
    if (!bailleurId) {
      const tel = brute.telephone_bailleur ? normaliserTelephone(texte(brute.telephone_bailleur, 30)) : null;
      const paysBrut = texte(brute.pays_bailleur, 60);
      const pays = !paysBrut || /^rdc$/i.test(paysBrut) ? "République démocratique du Congo" : paysBrut;
      const { data, error } = await supabase
        .from("proprietaires")
        .insert({ nom_complet: nomBailleur, telephone: tel, pays })
        .select("id")
        .single();
      if (error || !data) { refuser(n, "Le bailleur n'a pas pu être créé."); continue; }
      bailleurId = data.id;
      bailleurs.set(cle(nomBailleur), data.id);
      rapport.bailleurs++;
    }

    const { data: bien, error: eBien } = await supabase
      .from("biens")
      .insert({ nom, quartier, ville, type: lireTypeLibre(brute.type), proprietaire_id: bailleurId })
      .select("id")
      .single();
    if (eBien || !bien) { refuser(n, "Le bien n'a pas pu être créé."); continue; }
    nomsBiens.add(cle(nom));
    place--;
    rapport.biens++;

    if (bail) {
      let locataireId = locataires.get(bail.telephone);
      if (!locataireId) {
        const { data, error } = await supabase
          .from("locataires")
          .insert({ nom_complet: nomLocataire, telephone: bail.telephone })
          .select("id")
          .single();
        if (error || !data) { refuser(n, "Bien créé, mais le locataire n'a pas pu être créé."); continue; }
        locataireId = data.id;
        locataires.set(bail.telephone, data.id);
        rapport.locataires++;
      }
      const { error } = await supabase.from("baux").insert({
        bien_id: bien.id,
        locataire_id: locataireId,
        loyer_mensuel: bail.loyer,
        jour_echeance: bail.jour,
        debut: bail.debut,
        devise: bail.devise,
        garantie_montant: bail.garantie,
        garantie_recue_le: bail.garantie ? bail.debut : null,
      });
      if (error) { refuser(n, "Bien créé, mais le bail n'a pas pu être créé."); continue; }
      rapport.baux++;
    }
  }

  if (rapport.baux) await supabase.rpc("generer_echeances", { p_mois: moisCourant() });
  revalidatePath("/tableau-de-bord", "layout");
  return rapport;
}
