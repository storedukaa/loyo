import type { Client, LigneJournal, Paiement } from "./donnees";
import { estPayant } from "./etats";
import { JOUR_MS, jourKinshasa } from "./temps";

/** Chiffres de la vue d'ensemble, calculés à partir des vraies lignes (aucune valeur inventée). */
export function calculerVueEnsemble(clients: Client[], paiements: Paiement[], journal: LigneJournal[], maintenant = Date.now()) {
  const il30 = new Date(maintenant - 30 * JOUR_MS).toISOString();
  const il60 = new Date(maintenant - 60 * JOUR_MS).toISOString();
  const il7 = new Date(maintenant - 7 * JOUR_MS).toISOString();

  const inscrits = clients.length;
  const inscrits30 = clients.filter((c) => c.inscritLe >= il30).length;
  const inscrits30Avant = clients.filter((c) => c.inscritLe >= il60 && c.inscritLe < il30).length;

  const actifs7 = clients.filter((c) => c.vuLe && c.vuLe >= il7).length;

  const payants = clients.filter((c) => estPayant(c.etat)).length;
  const activations30 = journal.filter((j) => j.action === "activer" && j.creeLe >= il30).length;

  // Encaissé : paiements confirmés, en USD (la devise des abonnements), mois calendaire à Kinshasa.
  const moisCle = jourKinshasa(new Date(maintenant)).slice(0, 7);
  const d = new Date(`${moisCle}-15T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - 1);
  const moisPrecedentCle = d.toISOString().slice(0, 7);
  const confirmes = paiements.filter((p) => p.statut === "confirme" && p.devise === "USD");
  const encaisseMois = somme(confirmes.filter((p) => jourKinshasa(p.recuLe).startsWith(moisCle)));
  const encaisseMoisPrecedent = somme(confirmes.filter((p) => jourKinshasa(p.recuLe).startsWith(moisPrecedentCle)));

  // Inscriptions par jour sur 30 jours (aujourd'hui compris).
  const jours: { jour: string; n: number }[] = [];
  for (let i = 29; i >= 0; i--) jours.push({ jour: jourKinshasa(new Date(maintenant - i * JOUR_MS)), n: 0 });
  const index = new Map(jours.map((j, i) => [j.jour, i]));
  for (const c of clients) {
    const i = index.get(jourKinshasa(c.inscritLe));
    if (i !== undefined) jours[i].n += 1;
  }

  return {
    inscrits,
    inscrits30,
    inscrits30Avant,
    actifs7,
    payants,
    activations30,
    encaisseMois,
    encaisseMoisPrecedent,
    moisCle,
    moisPrecedentCle,
    jours,
  };
}

function somme(p: Paiement[]): number {
  return p.reduce((t, x) => t + x.montant, 0);
}

/** Ce qui demande une action : essais qui finissent, abonnements à relancer, paiements à vérifier. */
export function calculerATraiter(clients: Client[], paiements: Paiement[], maintenant = Date.now()) {
  const n = new Date(maintenant).toISOString();
  const dans3 = new Date(maintenant + 3 * JOUR_MS).toISOString();
  const il7 = new Date(maintenant - 7 * JOUR_MS).toISOString();
  return {
    essais: clients.filter((c) => c.etat === "essai" && c.essaiFin && c.essaiFin <= dans3),
    aRelancer: clients.filter((c) => c.etat === "expire" && c.finPeriode && c.finPeriode >= il7 && c.finPeriode <= n),
    aVerifier: paiements.filter((p) => p.statut === "a_verifier"),
  };
}

export type Evenement = {
  cle: string;
  type: "inscription" | "paiement" | "action";
  date: string;
  clientId: string | null;
  titre: string;
  detail: string;
};
