export type Statut = "payee" | "partielle" | "en_retard" | "a_venir" | "libre";

export const libellesStatut: Record<Statut, string> = {
  payee: "Payé",
  partielle: "Partiel",
  en_retard: "En retard",
  a_venir: "À venir",
  libre: "Libre",
};

/** Ordre d'urgence : en retard d'abord. */
export const ordreStatut: Record<Statut, number> = {
  en_retard: 0,
  partielle: 1,
  a_venir: 2,
  payee: 3,
  libre: 4,
};

export function estStatut(v: unknown): v is Statut {
  return typeof v === "string" && v in libellesStatut;
}

/** Moyens proposés à la saisie (RDC). */
export const moyensPaiement = {
  m_pesa: "M-Pesa",
  orange_money: "Orange Money",
  airtel_money: "Airtel Money",
  virement: "Virement",
  especes_cdf: "Espèces en CDF",
  especes_usd: "Espèces en USD",
} as const;

/** Tous les libellés, y compris les anciens moyens déjà enregistrés. */
export const libellesMoyens: Record<string, string> = {
  ...moyensPaiement,
  mobile_money: "Mobile Money",
  especes: "Espèces",
};

/** À partir du 9 avril 2027, la BCC interdit les paiements en espèces en devises. */
export const FIN_DOLLAR_CASH = "2027-04-09";

export type MoyenPaiement = keyof typeof moyensPaiement;

export const typesBien = {
  appartement: "Appartement",
  studio: "Studio",
  villa: "Villa",
  magasin: "Magasin",
  bureau: "Bureau",
} as const;

export type TypeBien = keyof typeof typesBien;

export const categoriesDepense = {
  eau: "Eau (Regideso)",
  electricite: "Électricité (SNEL)",
  groupe: "Groupe électrogène, carburant",
  gardiennage: "Gardiennage",
  reparation: "Réparation, entretien",
  taxe: "Impôt, taxe",
  autre: "Autre",
} as const;

export type CategorieDepense = keyof typeof categoriesDepense;
