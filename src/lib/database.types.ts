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
      abonnements: {
        Row: { user_id: string; plan: string; etat: string; essai_fin: string | null; fin_periode: string | null; motif_suspension: string | null; cree_le: string; maj_le: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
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
      sessions_saspay: {
        Row: { id: string; user_id: string; ouverte_par: string | null; montant: number; devise: string; jours: number; statut: string; transaction_id: string | null; reference: string | null; cree_le: string; payee_le: string | null };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      depenses: {
        Row: { bien_id: string; categorie: string; cree_le: string; devise: string; faite_le: string; id: string; libelle: string | null; montant: number; user_id: string };
        Insert: { bien_id: string; categorie: string; cree_le?: string; devise?: string; faite_le?: string; id?: string; libelle?: string | null; montant: number; user_id?: string };
        Update: { bien_id?: string; categorie?: string; devise?: string; faite_le?: string; libelle?: string | null; montant?: number };
        Relationships: [
          { foreignKeyName: "depenses_bien_id_user_id_fkey"; columns: ["bien_id", "user_id"]; isOneToOne: false; referencedRelation: "biens"; referencedColumns: ["id", "user_id"] },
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
      membres: {
        Row: { id: string; agence_id: string; membre_id: string; role: string; email: string; cree_le: string };
        Insert: never;
        Update: { role?: string };
        Relationships: [];
      };
      invitations: {
        Row: { id: string; user_id: string; role: string; jeton: string; expire_le: string; utilisee_le: string | null; cree_le: string };
        Insert: { role?: string; user_id?: string };
        Update: never;
        Relationships: [];
      };
      journal: {
        Row: { id: number; user_id: string; auteur: string | null; auteur_email: string | null; action: string; detail: string; cree_le: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      locataires: {
        Row: { cree_le: string; id: string; nom_complet: string; telephone: string; user_id: string };
        Insert: { cree_le?: string; id?: string; nom_complet: string; telephone: string; user_id?: string };
        Update: { cree_le?: string; id?: string; nom_complet?: string; telephone?: string; user_id?: string };
        Relationships: [];
      };
      paiements_loyer: {
        Row: { cree_le: string; echeance_id: string; id: string; montant: number; moyen: string; note: string | null; paye_le: string; user_id: string; numero: number; taux_cdf: number | null; jeton_quittance: string };
        Insert: { cree_le?: string; echeance_id: string; id?: string; montant: number; moyen: string; note?: string | null; paye_le?: string; user_id?: string; taux_cdf?: number | null };
        Update: { montant?: number; moyen?: string; note?: string | null; paye_le?: string; taux_cdf?: number | null };
        Relationships: [
          { foreignKeyName: "paiements_loyer_echeance_id_user_id_fkey"; columns: ["echeance_id", "user_id"]; isOneToOne: false; referencedRelation: "echeances"; referencedColumns: ["id", "user_id"] },
        ];
      };
      profils: {
        Row: { cree_le: string; id: string; nom_agence: string; plan: string; user_id: string; telephone: string | null; adresse: string | null; ville: string; derniere_activite: string | null };
        Insert: { cree_le?: string; id?: string; nom_agence?: string; plan?: string; user_id?: string };
        Update: { nom_agence?: string; telephone?: string | null; adresse?: string | null; ville?: string };
        Relationships: [];
      };
      proprietaires: {
        Row: { commission_pct: number; cree_le: string; email: string | null; id: string; jeton_rapport: string; nom_complet: string; pays: string; telephone: string | null; user_id: string };
        Insert: { commission_pct?: number; cree_le?: string; email?: string | null; id?: string; jeton_rapport?: string; nom_complet: string; pays?: string; telephone?: string | null; user_id?: string };
        Update: { commission_pct?: number; cree_le?: string; email?: string | null; id?: string; jeton_rapport?: string; nom_complet?: string; pays?: string; telephone?: string | null; user_id?: string };
        Relationships: [];
      };
      abonnements: {
        Row: { user_id: string; plan: string; etat: string; essai_fin: string | null; fin_periode: string | null; motif_suspension: string | null; cree_le: string; maj_le: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      paiements_abonnement: {
        Row: { id: string; user_id: string; montant: number; devise: string; fournisseur: string; reference: string; statut: string; plan: string; jours: number; recu_le: string; saisi_par: string | null; cree_le: string };
        Insert: never;
        Update: never;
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
      saspay_enregistrer_session: { Args: { p_session: string; p_montant: number; p_devise: string }; Returns: undefined };
      saspay_sessions_en_attente: { Args: { p_corps: string; p_horodatage: string; p_signature: string }; Returns: string[] };
      saspay_traiter: { Args: { p_corps: string; p_horodatage: string; p_signature: string; p_session?: string }; Returns: string };
      generer_echeances: { Args: { p_mois: string }; Returns: number };
      agence_courante: { Args: never; Returns: string };
      est_gerant: { Args: never; Returns: boolean };
      rejoindre_agence: { Args: { p_jeton: string }; Returns: string };
      est_admin: { Args: never; Returns: boolean };
      marquer_activite: { Args: never; Returns: undefined };
      plan_courant: { Args: never; Returns: string };
      admin_utilisateurs: {
        Args: { p_id?: string };
        Returns: {
          id: string; email: string; telephone: string | null; nom_agence: string | null; ville: string | null;
          inscrit_le: string; email_confirme: boolean; derniere_connexion: string | null; derniere_activite: string | null;
          plan: string; etat: string; essai_fin: string | null; fin_periode: string | null; motif_suspension: string | null;
          membre_de: string | null; nb_biens: number;
        }[];
      };
      admin_usage: {
        Args: { p_id: string };
        Returns: { biens: number; baux_actifs: number; locataires: number; proprietaires: number; encaissements: number; dernier_encaissement: string | null; membres: number }[];
      };
      admin_paiements: {
        Args: { p_id?: string };
        Returns: {
          id: string; user_id: string; email: string | null; nom_agence: string | null; montant: number; devise: string;
          fournisseur: string; reference: string; statut: string; jours: number; recu_le: string;
        }[];
      };
      admin_journal: {
        Args: { p_cible?: string; p_limite?: number };
        Returns: {
          id: number; admin_email: string | null; action: string; cible: string | null; cible_email: string | null;
          cible_agence: string | null; details: Json; created_at: string;
        }[];
      };
      admin_activer: { Args: { p_id: string; p_reference: string; p_montant?: number; p_devise?: string }; Returns: string };
      admin_prolonger: { Args: { p_id: string }; Returns: string };
      admin_changer_plan: { Args: { p_id: string; p_plan: string }; Returns: undefined };
      admin_suspendre: { Args: { p_id: string; p_motif?: string }; Returns: undefined };
      admin_traiter_paiement: { Args: { p_paiement: string; p_valider: boolean }; Returns: undefined };
      invitation_agence: { Args: { p_jeton: string }; Returns: { agence: string | null; role: string; valide: boolean }[] };
      quittance: {
        Args: { p_jeton: string };
        Returns: {
          numero: number; agence: string; agence_telephone: string | null; agence_adresse: string | null; agence_ville: string;
          locataire: string; bien: string; quartier: string; ville: string; mois: string; montant: number; devise: string;
          paye_le: string; moyen: string; taux_cdf: number | null; montant_du: number; total_paye: number; emis_le: string;
        }[];
      };
      reversement_proprietaire: {
        Args: { p_jeton: string; p_mois: string };
        Returns: { devise: string; encaisse: number; commission: number; charges: number; a_reverser: number; commission_pct: number }[];
      };
      rapport_proprietaire: {
        Args: { p_jeton: string; p_mois: string };
        Returns: { agence: string; bien: string; montant_du: number; paye: number; proprietaire: string; quartier: string; statut: string; devise: string }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
