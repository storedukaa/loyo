import { formaterMois, formaterMontant, prenom } from "./format";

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
  bien: string;
  agence: string;
}): string {
  return `Bonjour ${prenom(p.locataire)}, votre loyer de ${formaterMois(p.mois)} (${formaterMontant(p.montant)}) pour ${p.bien} n'est pas encore réglé. Merci de nous contacter. ${p.agence}`;
}

export function messageRapport(p: { proprietaire: string; lien: string; agence: string }): string {
  return `Bonjour ${prenom(p.proprietaire)}, voici le point sur les loyers de vos biens, mis à jour en temps réel :\n${p.lien}\n\n${p.agence}`;
}
