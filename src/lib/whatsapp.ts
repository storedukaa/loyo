import { formaterDate, formaterMois, formaterMontant, prenom } from "./format";

/** Lien wa.me : numéro sans espaces ni +, texte encodé. */
export function lienWhatsApp(telephone: string | null | undefined, texte: string): string {
  const numero = (telephone ?? "").replace(/\D/g, "");
  const base = numero ? `https://wa.me/${numero}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(texte)}`;
}

export function messageRelance(p: {
  locataire: string;
  mois: string;
  montant: number;
  devise?: string | null;
  bien: string;
  agence: string;
}): string {
  return `Bonjour ${prenom(p.locataire)}, votre loyer de ${formaterMois(p.mois)} (${formaterMontant(p.montant, p.devise ?? "USD")}) pour ${p.bien} n'est pas encore réglé. Merci de nous contacter. ${p.agence}`;
}

export function messageRapport(p: { proprietaire: string; lien: string; agence: string }): string {
  return `Bonjour ${prenom(p.proprietaire)}, voici le point sur les loyers de vos biens, mis à jour en temps réel :\n${p.lien}\n\n${p.agence}`;
}

export function messageRecu(p: {
  numero: string;
  agence: string;
  locataire: string;
  montant: number;
  devise: string | null;
  payeLe: string;
  moyen: string;
  mois: string;
  bien: string;
  reste: number;
  lien?: string;
}): string {
  const reste = p.reste > 0 ? ` Reste dû : ${formaterMontant(p.reste, p.devise)}.` : " Votre loyer est entièrement réglé.";
  const lien = p.lien ? `\n\nVotre quittance : ${p.lien}` : "";
  return `Quittance ${p.agence} n° ${p.numero}\n\nBonjour ${prenom(p.locataire)}, nous avons bien reçu ${formaterMontant(p.montant, p.devise)} le ${formaterDate(p.payeLe, true)} par ${p.moyen}, pour le loyer de ${formaterMois(p.mois)} (${p.bien}).${reste}${lien}\n\nMerci. ${p.agence}`;
}
