import type { Fenetre } from "@/components/facade";

/** L'immeuble de l'exemple Mbote Immo (données inventées). */
const f = (
  id: string,
  bien: string,
  locataire: string | null,
  du: number,
  reste: number,
  statut: Fenetre["statut"],
  devise = "USD",
): Fenetre => ({ id, bien, locataire, du, reste, statut, devise });

export const fenetresExemple: Fenetre[] = [
  f("a1", "Appt 6A", "Héritier Kalala", 650, 0, "payee"),
  f("a2", "Appt 6B", "Ruth Kasongo", 650, 0, "payee"),
  f("a3", "Appt 5A", "Grâce Mbuyi", 900, 900, "en_retard"),
  f("b1", "Appt 5B", "Divine Nsimba", 400, 150, "partielle"),
  f("b2", "Appt 4A", "Michel Banza", 700, 0, "payee"),
  f("b3", "Appt 4B", null, 0, 0, "libre"),
  f("c1", "Appt 3A", "Patience Mwamba", 1100, 1100, "a_venir"),
  f("c2", "Appt 3B", "Sarah Lukusa", 850000, 850000, "en_retard", "CDF"),
  f("c3", "Appt 2A", "Joël Tshibanda", 600, 0, "payee"),
  f("d1", "Bureau 1A", "Kin Logistique", 1200, 0, "payee"),
  f("d2", "Bureau 1B", "Cabinet Lumbu", 1200, 0, "payee"),
  f("d3", "Local commercial", "Pharmacie du Fleuve", 1500, 0, "payee"),
];
