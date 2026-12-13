// Généré depuis le projet Supabase « loyo » (generate_typescript_types), puis réduit.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Rel = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      baux: {
        Row: { devise: string; garantie_montant: number | null; garantie_recue_le: string | null; garantie_retenue: number | null; garantie_motif_retenue: string | null; garantie_restituee_le: string | null; bien_id: string; cree_le: string; debut: string; fin: string | null; id: string; jour_echeance: number; locataire_id: string; loyer_mensuel: number; user_id: string };
        Insert: { devise?: string; garantie_montant?: number | null; garantie_recue_le?: string | null; garantie_retenue?: number | null; garantie_motif_retenue?: string | null; garantie_restituee_le?: string | null; bien_id: string; cree_le?: string; debut: string; fin?: string | null; id?: string; jour_echeance?: number; locataire_id: string; loyer_mensuel: number; user_id?: string };
        Update: { devise?: string; garantie_montant?: number | null; garantie_recue_le?: string | null; garantie_retenue?: number | null; garantie_motif_retenue?: string | null; garantie_restituee_le?: string | null; bien_id?: string; cree_le?: string; debut?: string; fin?: string | null; id?: string; jour_echeance?: number; locataire_id?: string; loyer_mensuel?: number; user_id?: string };
        Relationships: [
          { foreignKeyName: "baux_bien_id_user_id_fkey"; columns: ["bien_id", "user_id"]; isOneToOne: false; referencedRelation: "biens"; referencedColumns: ["id", "user_id"] },
          { foreignKeyName: "baux_locataire_id_user_id_fkey"; columns: ["locataire_id", "user_id"]; isOneToOne: false; referencedRelation: "locataires"; referencedColumns: ["id", "user_id"] },
        ];
      };
      biens: {
        Row: { adresse: string | null; cree_le: string; id: string; nom: string; proprietaire_id: string; quartier: string; type: string; user_id: string; ville: string };
        Insert: { adresse?: string | null; cree_le?: string; id?: string; nom: string; proprietaire_id: string; quartier: string; type: string; user_id?: string; ville?: string };
        Update: { adresse?: string | null; cree_le?: string; id?: string; nom?: string; proprietaire_id?: string; quartier?: string; type?: string; user_id?: string; ville?: string };
        Relationships: [
          { foreignKeyName: "biens_proprietaire_id_user_id_fkey"; columns: ["proprietaire_id", "user_id"]; isOneToOne: false; referencedRelation: "proprietaires"; referencedColumns: ["id", "user_id"] },
        ];
      };
      echeances: {
        Row: { devise: string; bail_id: string; cree_le: string; date_limite: string; id: string; mois: string; montant_du: number; user_id: string };
        Insert: { devise?: string; bail_id: string; cree_le?: string; date_limite: string; id?: string; mois: string; montant_du: number; user_id?: string };
        Update: { devise?: string; bail_id?: string; cree_le?: string; date_limite?: string; id?: string; mois?: string; montant_du?: number; user_id?: string };
        Relationships: [
          { foreignKeyName: "echeances_bail_id_user_id_fkey"; columns: ["bail_id", "user_id"]; isOneToOne: false; referencedRelation: "baux"; referencedColumns: ["id", "user_id"] },
        ];
      };
      locataires: {
        Row: { cree_le: string; id: string; nom_complet: string; telephone: string; user_id: string };
        Insert: { cree_le?: string; id?: string; nom_complet: string; telephone: string; user_id?: string };
        Update: { cree_le?: string; id?: string; nom_complet?: string; telephone?: string; user_id?: string };
        Relationships: [];
      };
      paiements_loyer: {
        Row: { cree_le: string; echeance_id: string; id: string; montant: number; moyen: string; note: string | null; paye_le: string; user_id: string };
        Insert: { cree_le?: string; echeance_id: string; id?: string; montant: number; moyen: string; note?: string | null; paye_le?: string; user_id?: string };
        Update: { cree_le?: string; echeance_id?: string; id?: string; montant?: number; moyen?: string; note?: string | null; paye_le?: string; user_id?: string };
        Relationships: [
          { foreignKeyName: "paiements_loyer_echeance_id_user_id_fkey"; columns: ["echeance_id", "user_id"]; isOneToOne: false; referencedRelation: "echeances"; referencedColumns: ["id", "user_id"] },
        ];
      };
      profils: {
        Row: { cree_le: string; id: string; nom_agence: string; plan: string; user_id: string };
        Insert: { cree_le?: string; id?: string; nom_agence?: string; plan?: string; user_id?: string };
        Update: { cree_le?: string; id?: string; nom_agence?: string; plan?: string; user_id?: string };
        Relationships: [];
      };
      proprietaires: {
        Row: { cree_le: string; email: string | null; id: string; jeton_rapport: string; nom_complet: string; pays: string; telephone: string | null; user_id: string };
        Insert: { cree_le?: string; email?: string | null; id?: string; jeton_rapport?: string; nom_complet: string; pays?: string; telephone?: string | null; user_id?: string };
        Update: { cree_le?: string; email?: string | null; id?: string; jeton_rapport?: string; nom_complet?: string; pays?: string; telephone?: string | null; user_id?: string };
        Relationships: [];
      };
    };
    Views: {
      vue_echeances: {
        Row: {
          bail_id: string | null; bien_id: string | null; bien_nom: string | null; bien_quartier: string | null;
          date_limite: string | null; id: string | null; locataire_id: string | null; locataire_nom: string | null;
          locataire_telephone: string | null; mois: string | null; montant_du: number | null; proprietaire_id: string | null;
          proprietaire_nom: string | null; reste_du: number | null; statut: string | null; total_paye: number | null; user_id: string | null; devise: string | null;
        };
        Relationships: Rel[];
      };
    };
    Functions: {
      generer_echeances: { Args: { p_mois: string }; Returns: number };
      rapport_proprietaire: {
        Args: { p_jeton: string; p_mois: string };
        Returns: { agence: string; bien: string; montant_du: number; paye: number; proprietaire: string; quartier: string; statut: string; devise: string }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
