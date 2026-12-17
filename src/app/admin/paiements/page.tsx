import Link from "next/link";
import { BadgeStatutPaiement, Panneau, TitreAdmin, VideAdmin } from "@/components/admin/ui-admin";
import { TraiterPaiement } from "@/components/admin/traiter-paiement";
import { lirePaiements } from "@/lib/admin/donnees";
import { libellesFournisseur, libellesStatutPaiement } from "@/lib/admin/etats";
import { exigerAdmin } from "@/lib/admin/garde";
import { dateFr, jourKinshasa } from "@/lib/admin/temps";
import { formaterMois, formaterMontant, formaterTotaux, totauxParDevise } from "@/lib/format";

export const metadata = { title: "Paiements · Admin" };

const STATUTS = ["a_verifier", "confirme", "rejete"] as const;

export default async function PagePaiements({ searchParams }: PageProps<"/admin/paiements">) {
  await exigerAdmin();
  const sp = await searchParams;
  const brut = Array.isArray(sp.statut) ? sp.statut[0] : sp.statut;
  const statut = (STATUTS as readonly string[]).includes(brut ?? "") ? (brut as string) : "";

  const tous = await lirePaiements();
  const liste = statut ? tous.filter((p) => p.statut === statut) : tous;

  const moisCle = jourKinshasa(new Date()).slice(0, 7);
  const d = new Date(`${moisCle}-15T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - 1);
  const precedentCle = d.toISOString().slice(0, 7);
  const confirmes = tous.filter((p) => p.statut === "confirme");
  const total = (cle: string) =>
    formaterTotaux(totauxParDevise(confirmes.filter((p) => jourKinshasa(p.recuLe).startsWith(cle)), (p) => p.devise, (p) => p.montant));

  const filtres = [["", "Tous"], ...STATUTS.map((s) => [s, libellesStatutPaiement[s]])] as const;

  return (
    <>
      <TitreAdmin titre="Paiements" description="Les paiements d'abonnement reçus des agences. Seuls les paiements confirmés comptent dans les totaux." />

      <div className="mb-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-bordure bg-surface p-4">
          <p className="text-[13px] text-texte-doux">Encaissé en {formaterMois(`${moisCle}-01`)}</p>
          <p className="chiffres titre mt-2 text-[22px] leading-none font-semibold sm:text-[26px]">{total(moisCle)}</p>
        </div>
        <div className="rounded-xl border border-bordure bg-surface p-4">
          <p className="text-[13px] text-texte-doux">Encaissé en {formaterMois(`${precedentCle}-01`)}</p>
          <p className="chiffres titre mt-2 text-[22px] leading-none font-semibold sm:text-[26px]">{total(precedentCle)}</p>
        </div>
      </div>

      <nav aria-label="Filtrer par statut" className="mb-3 flex flex-wrap gap-1.5">
        {filtres.map(([v, l]) => (
          <Link
            key={v || "tous"}
            href={v ? `/admin/paiements?statut=${v}` : "/admin/paiements"}
            aria-current={statut === v ? "page" : undefined}
            className={`flex min-h-9 items-center rounded-full border px-3 text-[13.5px] ${
              statut === v ? "border-accent bg-accent-doux font-medium text-accent-texte" : "border-bordure bg-surface text-texte-doux hover:text-texte"
            }`}
          >
            {l}
          </Link>
        ))}
      </nav>

      <Panneau sansMarge>
        {liste.length === 0 ? (
          <VideAdmin
            texte={
              statut
                ? "Aucun paiement avec ce statut."
                : "Aucun paiement enregistré. Quand une agence paie, ouvre sa fiche et clique « Activer 30 jours » avec la référence du paiement."
            }
            action={
              <Link href="/admin/utilisateurs" className="text-[14px] font-medium text-accent-texte hover:underline">
                Voir les clients
              </Link>
            }
          />
        ) : (
          <>
            <ul className="divide-y divide-bordure md:hidden">
              {liste.map((p) => (
                <li key={p.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="chiffres text-[15px] font-medium">{formaterMontant(p.montant, p.devise)}</p>
                      <Link href={`/admin/utilisateurs/${p.userId}`} className="block truncate text-[13px] text-texte-doux hover:underline">
                        {p.nomAgence ?? p.email ?? "Compte supprimé"}
                      </Link>
                    </div>
                    <BadgeStatutPaiement statut={p.statut} />
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-texte-doux">
                    {dateFr(p.recuLe)}, {libellesFournisseur[p.fournisseur] ?? p.fournisseur}, réf. <span className="break-all">{p.reference}</span>
                  </p>
                  {p.statut === "a_verifier" ? (
                    <div className="mt-2.5">
                      <TraiterPaiement paiementId={p.id} clientId={p.userId} resume={formaterMontant(p.montant, p.devise)} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-bordure text-[12.5px] text-texte-doux">
                    <th scope="col" className="px-4 py-2.5 font-medium">Date</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Client</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">Montant</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Devise</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Fournisseur</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Référence</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bordure">
                  {liste.map((p) => (
                    <tr key={p.id} className="align-top hover:bg-surface-2">
                      <td className="chiffres px-4 py-2.5 whitespace-nowrap">{dateFr(p.recuLe)}</td>
                      <td className="max-w-56 px-3 py-2.5">
                        <Link href={`/admin/utilisateurs/${p.userId}`} className="block truncate font-medium hover:underline">
                          {p.nomAgence ?? p.email ?? "Compte supprimé"}
                        </Link>
                      </td>
                      <td className="chiffres px-3 py-2.5 text-right whitespace-nowrap">{formaterMontant(p.montant, p.devise).replace(/\u00a0\S+$/, "")}</td>
                      <td className="px-3 py-2.5">{p.devise}</td>
                      <td className="px-3 py-2.5">{libellesFournisseur[p.fournisseur] ?? p.fournisseur}</td>
                      <td className="max-w-48 px-3 py-2.5 break-all">{p.reference}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-col items-start gap-2">
                          <BadgeStatutPaiement statut={p.statut} />
                          {p.statut === "a_verifier" ? (
                            <TraiterPaiement paiementId={p.id} clientId={p.userId} resume={formaterMontant(p.montant, p.devise)} />
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panneau>
    </>
  );
}
