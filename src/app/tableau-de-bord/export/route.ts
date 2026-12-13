import { exigerUtilisateur } from "@/lib/auth";

/** Export CSV du registre des échéances (compatible Excel : BOM + point-virgule). */
export async function GET() {
  const { supabase } = await exigerUtilisateur();
  const { data, error } = await supabase
    .from("vue_echeances")
    .select("mois, date_limite, bien_nom, bien_quartier, locataire_nom, locataire_telephone, proprietaire_nom, devise, montant_du, total_paye, reste_du, statut")
    .order("mois", { ascending: false })
    .order("bien_nom");
  if (error) return new Response("Export impossible pour le moment.", { status: 500 });

  const entetes = ["Mois", "Date limite", "Bien", "Quartier", "Locataire", "Téléphone", "Bailleur", "Devise", "Dû", "Payé", "Reste", "Statut"];
  const cellule = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[";\n\r]/.test(s) || /^[=+\-@]/.test(s) ? `"${s.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"` : s;
  };
  const lignes = (data ?? []).map((r) =>
    [r.mois, r.date_limite, r.bien_nom, r.bien_quartier, r.locataire_nom, r.locataire_telephone, r.proprietaire_nom, r.devise, r.montant_du, r.total_paye, r.reste_du, r.statut]
      .map(cellule)
      .join(";"),
  );
  const csv = "﻿" + [entetes.join(";"), ...lignes].join("\r\n");
  const jour = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="loyo-registre-${jour}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
