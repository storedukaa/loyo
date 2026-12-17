import type { NextRequest } from "next/server";
import { lireClients } from "@/lib/admin/donnees";
import { libellesEtat } from "@/lib/admin/etats";
import { filtrerClients, lireFiltres } from "@/lib/admin/filtres";
import { verifierAdmin } from "@/lib/admin/garde";

/** Export CSV de la liste filtrée des clients (compatible Excel : BOM + point-virgule). */
export async function GET(requete: NextRequest) {
  // Pas admin : même réponse qu'une adresse qui n'existe pas.
  if (!(await verifierAdmin())) return new Response("Page introuvable", { status: 404 });

  let clients;
  try {
    clients = await lireClients();
  } catch {
    return new Response("Export impossible pour le moment. Réessaie dans un instant.", { status: 500 });
  }
  const liste = filtrerClients(clients, lireFiltres(requete.nextUrl.searchParams));

  // Une cellule qui commence par = + - @ serait lue comme une formule par Excel : on la neutralise.
  const cellule = (v: unknown) => {
    const s = v == null ? "" : String(v);
    const sur = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[";\n\r']/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur;
  };
  const entetes = ["Agence", "E-mail", "Téléphone", "Ville", "Inscription", "Dernière connexion", "Plan", "État", "Fin de période", "Biens"];
  const lignes = liste.map((c) =>
    [
      c.nomAgence,
      c.email,
      c.telephone,
      c.ville,
      c.inscritLe.slice(0, 10),
      c.vuLe?.slice(0, 10),
      c.plan === "pro" ? "Agence" : "Découverte",
      libellesEtat[c.etat],
      c.finPeriode?.slice(0, 10),
      c.nbBiens,
    ]
      .map(cellule)
      .join(";"),
  );
  const csv = "\uFEFF" + [entetes.join(";"), ...lignes].join("\r\n");
  const jour = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="loyo-clients-${jour}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
