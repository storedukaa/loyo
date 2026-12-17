import Link from "next/link";
import { Panneau, TitreAdmin, VideAdmin, styleChamp } from "@/components/admin/ui-admin";
import { styleBouton } from "@/components/ui";
import { lireJournal } from "@/lib/admin/donnees";
import { libellesAction } from "@/lib/admin/etats";
import { exigerAdmin } from "@/lib/admin/garde";
import { dateFr, dateHeureFr } from "@/lib/admin/temps";
import { formaterMontant, formaterNombre } from "@/lib/format";

export const metadata = { title: "Journal · Admin" };

function un(v: string | string[] | undefined) {
  return ((Array.isArray(v) ? v[0] : v) ?? "").trim();
}

function detail(details: Record<string, unknown>): string {
  const m: string[] = [];
  if (typeof details.reference === "string") m.push(`réf. ${details.reference}`);
  if (details.montant != null) m.push(formaterMontant(Number(details.montant), String(details.devise ?? "USD")));
  if (typeof details.fin_periode === "string") m.push(`jusqu'au ${dateFr(details.fin_periode)}`);
  if (typeof details.avant === "string" && typeof details.apres === "string")
    m.push(`${details.avant === "pro" ? "Agence" : "Découverte"} → ${details.apres === "pro" ? "Agence" : "Découverte"}`);
  if (typeof details.motif === "string") m.push(`motif : ${details.motif}`);
  return m.join(", ");
}

export default async function PageJournal({ searchParams }: PageProps<"/admin/journal">) {
  await exigerAdmin();
  const sp = await searchParams;
  const action = un(sp.action);
  const q = un(sp.q).slice(0, 100).toLowerCase();

  const tout = await lireJournal(undefined, 2000);
  const liste = tout.filter(
    (j) =>
      (!action || j.action === action) &&
      (!q || [j.cibleAgence, j.cibleEmail, j.adminEmail].some((v) => v?.toLowerCase().includes(q))),
  );
  const filtre = Boolean(action || q);

  return (
    <>
      <TitreAdmin
        titre="Journal"
        description={`Chaque action faite depuis l'admin, avec son auteur. ${formaterNombre(tout.length)} ligne${tout.length > 1 ? "s" : ""}. Rien ne peut y être modifié.`}
      />

      <form method="get" role="search" className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <label>
          <span className="sr-only">Client ou admin</span>
          <input name="q" defaultValue={q} placeholder="Agence ou e-mail" className={styleChamp} />
        </label>
        <label>
          <span className="sr-only">Action</span>
          <select name="action" defaultValue={action} className={styleChamp}>
            <option value="">Toutes les actions</option>
            {Object.entries(libellesAction).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={styleBouton.principal}>
          Filtrer
        </button>
      </form>

      <Panneau sansMarge>
        {liste.length === 0 ? (
          <VideAdmin
            texte={filtre ? "Aucune action ne correspond à ces filtres." : "Aucune action pour l'instant. Les activations, prolongations et suspensions s'inscriront ici."}
            action={
              filtre ? (
                <Link href="/admin/journal" className={styleBouton.secondaire}>
                  Effacer les filtres
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ol className="divide-y divide-bordure">
            {liste.map((j) => (
              <li key={j.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                <time dateTime={j.creeLe} className="chiffres text-[13px] text-texte-doux">
                  {dateHeureFr(j.creeLe)}
                </time>
                <div className="min-w-0">
                  <p className="text-[14px]">
                    <span className="font-medium">{libellesAction[j.action] ?? j.action}</span>
                    {" pour "}
                    {j.cible ? (
                      <Link href={`/admin/utilisateurs/${j.cible}`} className="font-medium text-accent-texte hover:underline">
                        {j.cibleAgence ?? j.cibleEmail}
                      </Link>
                    ) : (
                      <span className="text-texte-doux">un compte supprimé</span>
                    )}
                  </p>
                  <p className="text-[12.5px] text-texte-doux">
                    {[detail(j.details), `par ${j.adminEmail ?? "un admin supprimé"}`].filter(Boolean).join(", ")}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Panneau>
    </>
  );
}
