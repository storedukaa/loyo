import type { Database } from "./database.types";

type Tables = Database["public"]["Tables"];

export type Profil = Tables["profils"]["Row"];
export type Proprietaire = Tables["proprietaires"]["Row"];
export type Bien = Tables["biens"]["Row"];
export type Locataire = Tables["locataires"]["Row"];
export type Bail = Tables["baux"]["Row"];
export type Echeance = Tables["echeances"]["Row"];
export type PaiementLoyer = Tables["paiements_loyer"]["Row"];
export type VueEcheance = Database["public"]["Views"]["vue_echeances"]["Row"];
export type LigneRapport = Database["public"]["Functions"]["rapport_proprietaire"]["Returns"][number];

export type { Database };
export type { Statut, MoyenPaiement, TypeBien } from "./statuts";
