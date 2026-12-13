import { Facade, type Fenetre } from "./facade";

/** L'immeuble de l'exemple Mbote Immo, à Gombe (données inventées). */
const f = (id: string, bien: string, locataire: string | null, du: number, reste: number, statut: Fenetre["statut"], devise = "USD"): Fenetre => ({
  id,
  bien,
  locataire,
  du,
  reste,
  statut,
  devise,
});

const fenetres: Fenetre[] = [
  f("a1", "Résidence du Fleuve, appt 6A", "Héritier Kalala", 650, 0, "payee"),
  f("a2", "Résidence du Fleuve, appt 6B", "Ruth Kasongo", 650, 0, "payee"),
  f("a3", "Résidence du Fleuve, appt 5A", "Grâce Mbuyi", 900, 900, "en_retard"),
  f("b1", "Résidence du Fleuve, appt 5B", "Divine Nsimba", 400, 150, "partielle"),
  f("b2", "Résidence du Fleuve, appt 4A", "Michel Banza", 700, 0, "payee"),
  f("b3", "Résidence du Fleuve, appt 4B", null, 0, 0, "libre"),
  f("c1", "Résidence du Fleuve, appt 3A", "Patience Mwamba", 1100, 1100, "a_venir"),
  f("c2", "Résidence du Fleuve, appt 3B", "Sarah Lukusa", 850000, 850000, "en_retard", "CDF"),
  f("c3", "Résidence du Fleuve, appt 2A", "Joël Tshibanda", 600, 0, "payee"),
  f("d1", "Résidence du Fleuve, bureau 1A", "Kin Logistique SARL", 1200, 0, "payee"),
  f("d2", "Résidence du Fleuve, bureau 1B", "Cabinet Lumbu", 1200, 0, "payee"),
  f("d3", "Résidence du Fleuve, local RDC", "Pharmacie du Fleuve", 1500, 0, "payee"),
];

export function FacadeDemo() {
  return <Facade fenetres={fenetres} enseigne="Mbote Immo" allumage />;
}
