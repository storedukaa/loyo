import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { ActionsAbonnement } from "@/components/admin/actions-abonnement";
import { BadgeEtat, BadgePlan, BadgeStatutPaiement, Icone, Panneau, VideAdmin } from "@/components/admin/ui-admin";
import { styleBouton } from "@/components/ui";
import { lireClient, lireClients, lireJournal, lirePaiements, lireUsage } from "@/lib/admin/donnees";
import { libellesAction, libellesFournisseur } from "@/lib/admin/etats";
import { exigerAdmin } from "@/lib/admin/garde";
import { dateFr, dateHeureFr, echeanceRelative, ilYa } from "@/lib/admin/temps";
import { formaterDate, formaterMontant, formaterNombre, formaterTelephone } from "@/lib/format";
import { lienWhatsApp } from "@/lib/whatsapp";

export const metadata = { title: "Fiche client · Admin" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function Ligne({ terme, children }: { terme: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-[13.5px] text-texte-doux">{terme}</dt>
      <dd className="min-w-0 text-right text-[14px]">{children}</dd>
    </div>
  );
}

function detailJournal(details: Record<string, unknown>): string {
  const morceaux: string[] = [];
  if (typeof details.reference === "string") morceaux.push(`réf. ${details.reference}`);
  if (details.montant != null) morceaux.push(formaterMontant(Number(details.montant), String(details.devise ?? "USD")));
  if (typeof details.fin_periode === "string") morceaux.push(`jusqu'au ${dateFr(details.fin_periode)}`);
  if (typeof details.apres === "string") morceaux.push(details.apres === "pro" ? "vers Agence" : "vers Découverte");
  if (typeof details.motif === "string") morceaux.push(`motif : ${details.motif}`);
  return morceaux.join(", ");
}

export default async function FicheClient({ params }: PageProps<"/admin/utilisateurs/[id]">) {
  await exigerAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const client = await lireClient(id.toLowerCase());
  if (!client) notFound();

  const [usage, paiements, journal, clients] = await Promise.all([lireUsage(client.id), lirePaiements(client.id), lireJournal(client.id, 100), lireClients()]);
  const agenceMere = client.membreDe ? clients.find((c) => c.id === client.membreDe) : null;
  const message = `Bonjour, c'est Oscar de Loyo. Je reviens vers vous au sujet de votre abonnement pour ${client.nomAgence}.`;

  return (
    <>
      <Link href="/admin/utilisateurs" className="-ml-2 mb-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-[14px] text-texte-doux hover:bg-surface-2 hover:text-texte">
        <Icone icone={ArrowLeft} /> Clients
      </Link>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-[24px] leading-tight font-semibold tracking-[-0.025em] sm:text-[26px]">{client.nomAgence}</h1>
            <BadgeEtat etat={client.etat} />
          </div>
          <p className="mt-1 text-[14px] text-texte-doux">
            Inscrit le {dateFr(client.inscritLe)}, vu {ilYa(client.vuLe).toLowerCase()}
            {client.emailConfirme ? "" : ", e-mail non confirmé"}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {client.telephone ? (
            <a href={lienWhatsApp(client.telephone, message)} target="_blank" rel="noopener noreferrer" className={styleBouton.secondaire}>
              <Icone icone={MessageCircle} /> Écrire sur WhatsApp
            </a>
          ) : null}
          <a href={`mailto:${client.email}`} className={styleBouton.secondaire}>
            <Icone icone={Mail} /> E-mail
          </a>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-3">
          <Panneau titre="Identité">
            <dl className="-my-2 divide-y divide-bordure">
              <Ligne terme="E-mail">
                <span className="break-all">{client.email}</span>
              </Ligne>
              <Ligne terme="Téléphone">
                {client.telephone ? <span className="chiffres">{formaterTelephone(client.telephone)}</span> : <span className="text-texte-doux">Non renseigné</span>}
              </Ligne>
              <Ligne terme="Ville">{client.ville ?? "—"}</Ligne>
              {agenceMere ? (
                <Ligne terme="Membre de l'équipe">
                  <Link href={`/admin/utilisateurs/${agenceMere.id}`} className="font-medium text-accent-texte hover:underline">
                    {agenceMere.nomAgence}
                  </Link>
                </Ligne>
              ) : null}
            </dl>
          </Panneau>

          <Panneau titre="Usage dans Loyo">
            <dl className="grid grid-cols-3 gap-y-4 text-center">
              {[
                ["Biens", usage.biens],
                ["Baux actifs", usage.bauxActifs],
                ["Locataires", usage.locataires],
                ["Bailleurs", usage.proprietaires],
                ["Encaissements", usage.encaissements],
                ["Membres", usage.membres],
              ].map(([l, n]) => (
                <div key={l as string} className="flex flex-col-reverse">
                  <dt className="text-[12.5px] text-texte-doux">{l}</dt>
                  <dd className="chiffres titre text-[22px] font-semibold tracking-[-0.02em]">{formaterNombre(n as number)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-bordure pt-3 text-[13px] text-texte-doux">
              {usage.dernierEncaissement ? `Dernier loyer encaissé le ${formaterDate(usage.dernierEncaissement, true)}.` : "Aucun loyer encaissé dans Loyo pour l'instant."}
            </p>
          </Panneau>
        </div>

        <div className="space-y-3">
          <Panneau titre="Abonnement">
            <dl className="-mt-2 mb-4 divide-y divide-bordure">
              <Ligne terme="Plan">
                <BadgePlan plan={client.plan} />
              </Ligne>
              <Ligne terme="État">
                <BadgeEtat etat={client.etat} />
              </Ligne>
              <Ligne terme="Fin de période">
                {client.finPeriode ? (
                  <span className="chiffres">
                    {dateFr(client.finPeriode)} <span className="text-texte-doux">({echeanceRelative(client.finPeriode)})</span>
                  </span>
                ) : (
                  <span className="text-texte-doux">Aucune</span>
                )}
              </Ligne>
              {client.motifSuspension ? <Ligne terme="Motif de suspension">{client.motifSuspension}</Ligne> : null}
            </dl>
            <ActionsAbonnement clientId={client.id} nomAgence={client.nomAgence} plan={client.plan} finPeriode={client.finPeriode} />
          </Panneau>

          <Panneau titre="Paiements" sansMarge>
            {paiements.length === 0 ? (
              <VideAdmin texte="Aucun paiement enregistré. Quand l'agence paie, utilise « Activer 30 jours » avec la référence du paiement." />
            ) : (
              <ul className="divide-y divide-bordure">
                {paiements.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0">
                      <span className="chiffres block text-[14px] font-medium">{formaterMontant(p.montant, p.devise)}</span>
                      <span className="block truncate text-[12.5px] text-texte-doux">
                        {dateFr(p.recuLe)}, {libellesFournisseur[p.fournisseur] ?? p.fournisseur}, réf. {p.reference}
                      </span>
                    </span>
                    <BadgeStatutPaiement statut={p.statut} />
                  </li>
                ))}
              </ul>
            )}
          </Panneau>

          <Panneau titre="Journal des actions admin" sansMarge>
            {journal.length === 0 ? (
              <VideAdmin texte="Aucune action admin sur ce compte pour l'instant." />
            ) : (
              <ol className="divide-y divide-bordure">
                {journal.map((j) => (
                  <li key={j.id} className="px-4 py-3">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[14px] font-medium">{libellesAction[j.action] ?? j.action}</span>
                      <time dateTime={j.creeLe} className="shrink-0 text-[12.5px] text-texte-doux">
                        {dateHeureFr(j.creeLe)}
                      </time>
                    </span>
                    <span className="block text-[12.5px] text-texte-doux">
                      {[detailJournal(j.details), `par ${j.adminEmail ?? "un admin"}`].filter(Boolean).join(", ")}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Panneau>
        </div>
      </div>
    </>
  );
}
