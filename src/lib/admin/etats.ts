/** États d'abonnement affichés dans l'admin (calculés par public.etat_abonnement). */
export const ETATS = ["essai", "actif", "expire_bientot", "expire", "inactif"] as const;
export type Etat = (typeof ETATS)[number];

export const libellesEtat: Record<Etat, string> = {
  essai: "Essai",
  actif: "Actif",
  expire_bientot: "Expire bientôt",
  expire: "Expiré",
  inactif: "Inactif",
};

export function estEtat(v: unknown): v is Etat {
  return typeof v === "string" && (ETATS as readonly string[]).includes(v);
}

/** Abonné payant : plan Agence en cours (y compris dans ses 7 derniers jours). */
export function estPayant(etat: string): boolean {
  return etat === "actif" || etat === "expire_bientot";
}

export const libellesAction: Record<string, string> = {
  activer: "Activation 30 jours",
  prolonger: "Prolongation 30 jours",
  suspendre: "Suspension",
  changer_plan: "Changement de plan",
  valider_paiement: "Paiement validé",
  rejeter_paiement: "Paiement rejeté",
};

export const libellesStatutPaiement: Record<string, string> = {
  a_verifier: "À vérifier",
  confirme: "Confirmé",
  rejete: "Rejeté",
};

export const libellesFournisseur: Record<string, string> = {
  manuel: "Manuel",
  chariow: "Chariow",
  moneroo: "Moneroo",
  pawapay: "pawaPay",
  saspay: "SaSPay",
};
