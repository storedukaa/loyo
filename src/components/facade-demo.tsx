import { Facade, type Fenetre } from "./facade";

/** L'immeuble de l'exemple Kaya Immo (données inventées, décembre 2026). */
const fenetres: Fenetre[] = [
  { id: "a1", bien: "Les Palmiers, appt A1", locataire: "Ibrahim Traoré", du: 250000, reste: 0, statut: "payee" },
  { id: "a2", bien: "Les Palmiers, appt A2", locataire: "Kadi Coulibaly", du: 250000, reste: 0, statut: "payee" },
  { id: "a3", bien: "Les Palmiers, appt A3", locataire: "Mariam Koné", du: 450000, reste: 450000, statut: "en_retard" },
  { id: "b1", bien: "Les Palmiers, appt B1", locataire: "Fatou Bamba", du: 180000, reste: 80000, statut: "partielle" },
  { id: "b2", bien: "Les Palmiers, appt B2", locataire: "Yao Kouassi", du: 200000, reste: 0, statut: "payee" },
  { id: "b3", bien: "Les Palmiers, appt B3", locataire: null, du: 0, reste: 0, statut: "libre" },
  { id: "c1", bien: "Les Palmiers, appt C1", locataire: "Didier N'Guessan", du: 400000, reste: 400000, statut: "a_venir" },
  { id: "c2", bien: "Les Palmiers, appt C2", locataire: "Awa Ouattara", du: 120000, reste: 120000, statut: "en_retard" },
  { id: "c3", bien: "Les Palmiers, appt C3", locataire: "Serge Kouadio", du: 220000, reste: 0, statut: "payee" },
  { id: "d1", bien: "Les Palmiers, studio D1", locataire: "Rose Aka", du: 90000, reste: 0, statut: "payee" },
  { id: "d2", bien: "Les Palmiers, studio D2", locataire: "Paul Gnagne", du: 90000, reste: 0, statut: "payee" },
  { id: "d3", bien: "Les Palmiers, studio D3", locataire: "Inès Yapi", du: 90000, reste: 0, statut: "payee" },
];

export function FacadeDemo() {
  return <Facade fenetres={fenetres} enseigne="Kaya Immo" allumage />;
}
