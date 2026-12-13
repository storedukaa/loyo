export const site = {
  nom: "Loyo",
  slogan: "Les loyers de ton agence, sous contrôle",
  description:
    "Le registre des loyers des agences de Kinshasa, Lubumbashi et Kolwezi : loyers en USD et CDF, M-Pesa, Orange Money, Airtel Money, garanties tracées, relance WhatsApp et rapport en ligne pour chaque bailleur.",
  pays: "République démocratique du Congo",
  editeur: "Datalendo",
  responsable: "Oscar Aksanti",
  /** Les loyers se suivent en USD ou en CDF ; les abonnements Loyo se paient en USD. */
  deviseAbonnement: "USD",
  contact: "oscaraksanti@gmail.com",
  adresse: "Kinshasa, République démocratique du Congo",
  plans: {
    gratuit: {
      nom: "Découverte",
      prix: 0,
      limiteBiens: 5,
      resume: "Pour essayer Loyo sur quelques logements.",
      inclus: [
        "Jusqu'à 5 biens",
        "Tableau des loyers du mois",
        "Relance WhatsApp en un clic",
        "Rapport en ligne pour chaque propriétaire",
      ],
    },
    pro: {
      nom: "Agence",
      prix: 49,
      limiteBiens: 60,
      resume: "Pour une agence qui gère son portefeuille au quotidien.",
      inclus: [
        "Jusqu'à 60 biens",
        "Tout ce qui est dans Découverte",
        "Historique des échéances par bien",
        "Assistance par WhatsApp",
      ],
    },
  },
  surDemande: {
    nom: "Grand portefeuille",
    prix: 99,
    limiteBiens: 200,
    resume: "Jusqu'à 200 biens, à partir de 99 USD par mois. Sur demande.",
  },
} as const;

export type IdPlan = keyof typeof site.plans;

export function planDe(id: string | null | undefined) {
  return id === "pro" ? site.plans.pro : site.plans.gratuit;
}
