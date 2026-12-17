import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { BadgeEtat, BadgePlan, Icone, Panneau, TitreAdmin, VideAdmin, styleChamp } from "@/components/admin/ui-admin";
import { styleBouton } from "@/components/ui";
import { lireClients } from "@/lib/admin/donnees";
import { ETATS, libellesEtat } from "@/lib/admin/etats";
import { PAR_PAGE, filtrerClients, lireFiltres, versRecherche } from "@/lib/admin/filtres";
import { exigerAdmin } from "@/lib/admin/garde";
import { dateFr, ilYa } from "@/lib/admin/temps";
import { formaterNombre, formaterTelephone } from "@/lib/format";

export const metadata = { title: "Clients · Admin" };

export default async function PageClients({ searchParams }: PageProps<"/admin/utilisateurs">) {
  await exigerAdmin();
  const f = lireFiltres(await searchParams);
  const tous = await lireClients();
  const liste = filtrerClients(tous, f);
  const pages = Math.max(1, Math.ceil(liste.length / PAR_PAGE));
  const page = Math.min(f.page, pages);
  const visibles = liste.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);
  const filtre = Boolean(f.q || f.etat || f.plan);

  return (
    <>
      <TitreAdmin
        titre="Clients"
        description={`${formaterNombre(tous.length)} compte${tous.length > 1 ? "s" : ""} au total.`}
        actions={
          <a href={`/admin/utilisateurs/export${versRecherche({ ...f, page: 1 })}`} className={styleBouton.secondaire} download>
            <Icone icone={Download} /> Exporter en CSV
          </a>
        }
      />

      <form method="get" className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto_auto]" role="search">
        <label className="relative block">
          <span className="sr-only">Rechercher un nom, un e-mail ou un téléphone</span>
          <Search size={18} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-texte-doux" />
          <input name="q" defaultValue={f.q} placeholder="Nom, e-mail ou téléphone" className={`${styleChamp} pl-10`} />
        </label>
        <label>
          <span className="sr-only">État de l&apos;abonnement</span>
          <select name="etat" defaultValue={f.etat} className={styleChamp}>
            <option value="">Tous les états</option>
            {ETATS.map((e) => (
              <option key={e} value={e}>
                {libellesEtat[e]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Plan</span>
          <select name="plan" defaultValue={f.plan} className={styleChamp}>
            <option value="">Tous les plans</option>
            <option value="gratuit">Découverte</option>
            <option value="pro">Agence</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Trier par</span>
          <select name="tri" defaultValue={f.tri} className={styleChamp}>
            <option value="inscription">Plus récents</option>
            <option value="connexion">Dernière connexion</option>
            <option value="nom">Nom (A → Z)</option>
            <option value="biens">Nombre de biens</option>
          </select>
        </label>
        <button type="submit" className={styleBouton.principal}>
          Filtrer
        </button>
      </form>

      <Panneau sansMarge>
        {visibles.length === 0 ? (
          <VideAdmin
            texte={filtre ? "Aucun client ne correspond à ces filtres." : "Aucun client inscrit pour l'instant. Partage le lien d'inscription à une première agence."}
            action={
              filtre ? (
                <Link href="/admin/utilisateurs" className={styleBouton.secondaire}>
                  Effacer les filtres
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            {/* Téléphone : des cartes */}
            <ul className="divide-y divide-bordure md:hidden">
              {visibles.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/utilisateurs/${c.id}`} className="block px-4 py-3.5 hover:bg-surface-2">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-medium">{c.nomAgence}</span>
                        <span className="block truncate text-[13px] text-texte-doux">{c.email}</span>
                      </span>
                      <BadgeEtat etat={c.etat} />
                    </span>
                    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-texte-doux">
                      <span>
                        <BadgePlan plan={c.plan} />
                      </span>
                      <span>Inscrit le {dateFr(c.inscritLe)}</span>
                      <span>Vu : {ilYa(c.vuLe).toLowerCase()}</span>
                      {c.telephone ? <span className="chiffres">{formaterTelephone(c.telephone)}</span> : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Ordinateur : un tableau */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-bordure text-[12.5px] text-texte-doux">
                    <th scope="col" className="px-4 py-2.5 font-medium">Client</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Téléphone</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Inscription</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Dernière connexion</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Plan</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">État</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bordure">
                  {visibles.map((c) => (
                    <tr key={c.id} className="hover:bg-surface-2">
                      <td className="max-w-72 px-4 py-2.5">
                        <Link href={`/admin/utilisateurs/${c.id}`} className="block font-medium hover:underline">
                          <span className="block truncate">{c.nomAgence}</span>
                        </Link>
                        <span className="block truncate text-[13px] text-texte-doux">{c.email}</span>
                      </td>
                      <td className="chiffres px-3 py-2.5 whitespace-nowrap text-texte-doux">
                        {c.telephone ? formaterTelephone(c.telephone) : "—"}
                      </td>
                      <td className="chiffres px-3 py-2.5 whitespace-nowrap">{dateFr(c.inscritLe)}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap" title={c.vuLe ? dateFr(c.vuLe) : undefined}>
                        {ilYa(c.vuLe)}
                      </td>
                      <td className="px-3 py-2.5">
                        <BadgePlan plan={c.plan} />
                      </td>
                      <td className="px-4 py-2.5">
                        <BadgeEtat etat={c.etat} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panneau>

      {liste.length > 0 ? (
        <nav aria-label="Pagination" className="mt-3 flex items-center justify-between gap-3 text-[13.5px] text-texte-doux">
          <span className="chiffres">
            {formaterNombre((page - 1) * PAR_PAGE + 1)}–{formaterNombre((page - 1) * PAR_PAGE + visibles.length)} sur {formaterNombre(liste.length)}
          </span>
          <span className="flex gap-2">
            {page > 1 ? (
              <Link href={`/admin/utilisateurs${versRecherche({ ...f, page: page - 1 })}`} className={styleBouton.secondaire} aria-label="Page précédente">
                <Icone icone={ChevronLeft} />
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={`/admin/utilisateurs${versRecherche({ ...f, page: page + 1 })}`} className={styleBouton.secondaire} aria-label="Page suivante">
                <Icone icone={ChevronRight} />
              </Link>
            ) : null}
          </span>
        </nav>
      ) : null}
    </>
  );
}
