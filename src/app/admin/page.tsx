import Link from "next/link";
import { Activity, BadgeDollarSign, CreditCard, UserPlus, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GraphiqueInscriptions } from "@/components/admin/graphique-inscriptions";
import { BadgeEtat, BadgeStatutPaiement, Icone, Panneau, TitreAdmin, VideAdmin } from "@/components/admin/ui-admin";
import { lireClients, lireJournal, lirePaiements } from "@/lib/admin/donnees";
import { libellesAction, libellesFournisseur } from "@/lib/admin/etats";
import { calculerATraiter, calculerVueEnsemble, type Evenement } from "@/lib/admin/stats";
import { dateFr, echeanceRelative, ilYa } from "@/lib/admin/temps";
import { formaterMois, formaterMontant, formaterNombre } from "@/lib/format";
import { exigerAdmin } from "@/lib/admin/garde";

export const metadata = { title: "Vue d'ensemble · Admin" };

function Variation({ texte, ton = "neutre" }: { texte: string; ton?: "hausse" | "baisse" | "neutre" }) {
  const c = ton === "hausse" ? "text-succes" : ton === "baisse" ? "text-danger" : "text-texte-doux";
  return <p className={`mt-1 text-[12.5px] ${c}`}>{texte}</p>;
}

function CarteChiffre({ icone, libelle, valeur, children }: { icone: LucideIcon; libelle: string; valeur: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-bordure bg-surface p-4">
      <p className="flex items-center gap-2 text-[13.5px] text-texte-doux">
        <Icone icone={icone} />
        {libelle}
      </p>
      <p className="chiffres titre mt-2.5 text-[26px] leading-none font-semibold tracking-[-0.03em]">{valeur}</p>
      {children}
    </div>
  );
}

function ecart(n: number, avant: number): { texte: string; ton: "hausse" | "baisse" | "neutre" } {
  const d = n - avant;
  if (d === 0) return { texte: "Comme les 30 jours d'avant", ton: "neutre" };
  return { texte: `${d > 0 ? "+" : "−"}${formaterNombre(Math.abs(d))} par rapport aux 30 jours d'avant`, ton: d > 0 ? "hausse" : "baisse" };
}

export default async function VueEnsemble() {
  await exigerAdmin();
  const [clients, paiements, journal] = await Promise.all([lireClients(), lirePaiements(), lireJournal(undefined, 50)]);
  const s = calculerVueEnsemble(clients, paiements, journal);
  const t = calculerATraiter(clients, paiements);
  const nomDe = new Map(clients.map((c) => [c.id, c.nomAgence]));

  const evenements: Evenement[] = [
    ...clients.map((c) => ({
      cle: `i-${c.id}`,
      type: "inscription" as const,
      date: c.inscritLe,
      clientId: c.id,
      titre: `${c.nomAgence} s'est inscrite`,
      detail: c.email,
    })),
    ...paiements.map((p) => ({
      cle: `p-${p.id}`,
      type: "paiement" as const,
      date: p.recuLe,
      clientId: p.userId,
      titre: `Paiement de ${formaterMontant(p.montant, p.devise)}`,
      detail: `${p.nomAgence ?? p.email ?? "Client"}, ${libellesFournisseur[p.fournisseur] ?? p.fournisseur}, réf. ${p.reference}`,
    })),
    ...journal.map((j) => ({
      cle: `j-${j.id}`,
      type: "action" as const,
      date: j.creeLe,
      clientId: j.cible,
      titre: libellesAction[j.action] ?? j.action,
      detail: `${j.cibleAgence ?? j.cibleEmail ?? "Client supprimé"}, par ${j.adminEmail ?? "un admin"}`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

  const vInscrits = ecart(s.inscrits30, s.inscrits30Avant);
  const vEncaisse = ecart(s.encaisseMois, s.encaisseMoisPrecedent);
  const nbATraiter = t.essais.length + t.aRelancer.length + t.aVerifier.length;
  const iconeEvenement = { inscription: UserPlus, paiement: CreditCard, action: Activity } as const;

  return (
    <>
      <TitreAdmin
        titre="Vue d'ensemble"
        description={`${formaterNombre(s.inscrits)} agence${s.inscrits > 1 ? "s" : ""} inscrite${s.inscrits > 1 ? "s" : ""}, ${formaterNombre(s.payants)} sur le plan Agence.`}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <CarteChiffre icone={Users} libelle="Inscrits" valeur={formaterNombre(s.inscrits)}>
          <Variation texte={`+${formaterNombre(s.inscrits30)} sur 30 jours`} ton={vInscrits.ton} />
        </CarteChiffre>
        <CarteChiffre icone={Activity} libelle="Actifs (7 jours)" valeur={formaterNombre(s.actifs7)}>
          <Variation
            texte={s.inscrits ? `${Math.round((100 * s.actifs7) / s.inscrits)} % des inscrits` : "Aucun inscrit pour l'instant"}
          />
        </CarteChiffre>
        <CarteChiffre icone={BadgeDollarSign} libelle="Abonnés payants" valeur={formaterNombre(s.payants)}>
          <Variation
            texte={s.activations30 ? `+${formaterNombre(s.activations30)} activation${s.activations30 > 1 ? "s" : ""} sur 30 jours` : "Aucune activation sur 30 jours"}
            ton={s.activations30 ? "hausse" : "neutre"}
          />
        </CarteChiffre>
        <CarteChiffre icone={CreditCard} libelle="Encaissé ce mois-ci" valeur={formaterMontant(s.encaisseMois, "USD")}>
          <Variation
            texte={`${formaterMontant(s.encaisseMoisPrecedent, "USD")} en ${formaterMois(`${s.moisPrecedentCle}-01`)}`}
            ton={s.encaisseMois || s.encaisseMoisPrecedent ? vEncaisse.ton : "neutre"}
          />
        </CarteChiffre>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Panneau
          titre="Inscriptions, 30 derniers jours"
          action={<span className="chiffres text-[13px] text-texte-doux">{formaterNombre(s.inscrits30)} au total</span>}
        >
          <div className="pt-2">
            <GraphiqueInscriptions jours={s.jours} />
          </div>
        </Panneau>

        <Panneau
          titre="À traiter"
          action={<span className="chiffres text-[13px] text-texte-doux">{nbATraiter}</span>}
          sansMarge
        >
          {nbATraiter === 0 ? (
            <VideAdmin texte="Rien à traiter : aucun essai qui se termine, aucun abonnement à relancer, aucun paiement en attente." />
          ) : (
            <ul className="divide-y divide-bordure">
              {t.aVerifier.map((p) => (
                <li key={p.id}>
                  <Link href="/admin/paiements?statut=a_verifier" className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-2">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">Vérifier {formaterMontant(p.montant, p.devise)}</span>
                      <span className="block truncate text-[12.5px] text-texte-doux">
                        {p.nomAgence ?? p.email}, réf. {p.reference}
                      </span>
                    </span>
                    <BadgeStatutPaiement statut={p.statut} />
                  </Link>
                </li>
              ))}
              {t.essais.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/utilisateurs/${c.id}`} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-2">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">{c.nomAgence}</span>
                      <span className="block truncate text-[12.5px] text-texte-doux">Essai fini {echeanceRelative(c.essaiFin)}</span>
                    </span>
                    <BadgeEtat etat={c.etat} />
                  </Link>
                </li>
              ))}
              {t.aRelancer.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/utilisateurs/${c.id}`} className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-2">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">Relancer {c.nomAgence}</span>
                      <span className="block truncate text-[12.5px] text-texte-doux">Expiré le {dateFr(c.finPeriode)}</span>
                    </span>
                    <BadgeEtat etat={c.etat} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panneau>
      </div>

      <Panneau titre="Activité récente" className="mt-3" sansMarge>
        {evenements.length === 0 ? (
          <VideAdmin texte="Aucun événement pour l'instant. Les inscriptions, les paiements et tes actions s'afficheront ici." />
        ) : (
          <ol className="divide-y divide-bordure">
            {evenements.map((e) => {
              const contenu = (
                <>
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-texte-doux">
                    <Icone icone={iconeEvenement[e.type]} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{e.titre}</span>
                    <span className="block truncate text-[12.5px] text-texte-doux">{e.detail}</span>
                  </span>
                  <time dateTime={e.date} title={dateFr(e.date)} className="shrink-0 text-[12.5px] text-texte-doux">
                    {ilYa(e.date)}
                  </time>
                </>
              );
              return (
                <li key={e.cle}>
                  {e.clientId && nomDe.has(e.clientId) ? (
                    <Link href={`/admin/utilisateurs/${e.clientId}`} className="flex items-start gap-3 px-4 py-3 hover:bg-surface-2">
                      {contenu}
                    </Link>
                  ) : (
                    <div className="flex items-start gap-3 px-4 py-3">{contenu}</div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </Panneau>
    </>
  );
}
