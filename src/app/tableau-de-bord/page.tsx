import type { Metadata } from "next";
import Link from "next/link";
import { BoutonConfirmer } from "@/components/actions-client";
import { Facade, type Fenetre } from "@/components/facade";
import { FormulaireEncaisser } from "@/components/formulaire-encaisser";
import { IconeWhatsApp } from "@/components/icones";
import { SelecteurMois } from "@/components/selecteur-mois";
import {
  BadgeStatut,
  Carte,
  EnTetePage,
  EtatVide,
  LienBouton,
  Message,
  styleBouton,
} from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import {
  aujourdhui,
  cleMois,
  formaterDate,
  formaterMois,
  formaterMontant,
  formaterTelephone,
  formaterTotaux,
  lireMois,
  totauxParDevise,
} from "@/lib/format";
import {
  estStatut,
  libellesMoyens,
  libellesStatut,
  ordreStatut,
  type Statut,
} from "@/lib/statuts";
import { origine } from "@/lib/origine";
import { lienWhatsApp, messageRecu, messageRelance } from "@/lib/whatsapp";
import { Demarrage } from "@/components/demarrage";
import { chargerExemple, exempleCharge, viderExemple } from "./actions";

export const metadata: Metadata = { title: "Ce mois-ci" };

const FILTRES = [
  { cle: "tout", libelle: "Tout" },
  { cle: "en_retard", libelle: "En retard" },
  { cle: "partielle", libelle: "Partiel" },
  { cle: "payee", libelle: "Payé" },
  { cle: "a_venir", libelle: "À venir" },
] as const;

export default async function PageCeMois({
  searchParams,
}: PageProps<"/tableau-de-bord">) {
  const { supabase } = await exigerUtilisateur();
  const { nomAgence, telephone: telAgence, gerant } = await lireProfil();
  const sp = await searchParams;
  const mois = lireMois(sp.mois);
  const filtre = FILTRES.find((f) => f.cle === sp.filtre)?.cle ?? "tout";

  // Crée les échéances du mois affiché (sans doublon).
  const generation = await supabase.rpc("generer_echeances", { p_mois: mois });

  const [{ data: lignes, error }, { data: biens }, { data: passes }, base, { count: nbBaux }, avecExemple] = await Promise.all([
    supabase
      .from("vue_echeances")
      .select(
        "id, montant_du, total_paye, reste_du, statut, date_limite, bien_id, bien_nom, bien_quartier, locataire_nom, locataire_telephone, devise",
      )
      .eq("mois", mois),
    supabase.from("biens").select("id, nom").order("nom"),
    // Arriérés : ce qui reste dû sur les mois précédents, locataire par locataire.
    supabase
      .from("vue_echeances")
      .select("locataire_id, locataire_nom, locataire_telephone, reste_du, devise, mois")
      .lt("mois", mois)
      .gt("reste_du", 0),
    origine(),
    supabase.from("baux").select("id", { count: "exact", head: true }).is("fin", null),
    exempleCharge(),
  ]);

  const idsEcheances = (lignes ?? [])
    .map((l) => l.id)
    .filter((x): x is string => !!x);
  const { data: paiements } = idsEcheances.length
    ? await supabase
        .from("paiements_loyer")
        .select("id, echeance_id, montant, paye_le, moyen, numero, jeton_quittance")
        .in("echeance_id", idsEcheances)
        .order("paye_le", { ascending: false })
    : {
        data: [] as {
          id: string;
          echeance_id: string;
          montant: number;
          paye_le: string;
          moyen: string;
          numero: number;
          jeton_quittance: string;
        }[],
      };
  const dernierPaiement = new Map<
    string,
    { id: string; montant: number; paye_le: string; moyen: string; numero: number; jeton_quittance: string }
  >();
  for (const p of paiements ?? [])
    if (!dernierPaiement.has(p.echeance_id))
      dernierPaiement.set(p.echeance_id, p);

  const arrieres = new Map<
    string,
    { nom: string; telephone: string | null; mois: number; totaux: Map<string, number> }
  >();
  for (const a of passes ?? []) {
    if (!a.locataire_id) continue;
    const x = arrieres.get(a.locataire_id) ?? {
      nom: a.locataire_nom ?? "",
      telephone: a.locataire_telephone,
      mois: 0,
      totaux: new Map<string, number>(),
    };
    x.mois += 1;
    const d = a.devise ?? "USD";
    x.totaux.set(d, (x.totaux.get(d) ?? 0) + (a.reste_du ?? 0));
    arrieres.set(a.locataire_id, x);
  }
  const listeArrieres = [...arrieres.entries()].sort((a, b) => b[1].mois - a[1].mois || a[1].nom.localeCompare(b[1].nom));

  const nbBiens = biens?.length ?? 0;
  if (!nbBiens) {
    return (
      <>
        <EnTetePage
          titre="Ce mois-ci"
          description={`Bienvenue chez ${nomAgence}.`}
        />
        <Demarrage agenceOk={!!telAgence} bienOk={false} locationOk={false} />
        <EtatVide
          titre="Envie de voir Loyo plein d'abord ?"
          texte="Charge l'exemple de Mbote Immo, une agence de Kinshasa : 8 biens, des loyers en USD et en CDF, payés, partiels et en retard. Tu le vides en un geste quand tu veux. Ou importe directement ton fichier Excel."
          actions={
            <>
              <BoutonConfirmer action={chargerExemple} variante="principal">
                Charger l&apos;exemple Mbote Immo
              </BoutonConfirmer>
              <LienBouton href="/tableau-de-bord/import" variante="secondaire">
                Importer mon fichier Excel
              </LienBouton>
            </>
          }
        />
      </>
    );
  }

  const echeances = (lignes ?? [])
    .filter((l) => l.id && estStatut(l.statut))
    .map((l) => ({
      ...l,
      id: l.id!,
      statut: l.statut as Statut,
      montant_du: l.montant_du ?? 0,
      reste_du: l.reste_du ?? 0,
      total_paye: l.total_paye ?? 0,
    }))
    .sort(
      (a, b) =>
        ordreStatut[a.statut] - ordreStatut[b.statut] ||
        (a.date_limite ?? "").localeCompare(b.date_limite ?? "") ||
        (a.locataire_nom ?? "").localeCompare(b.locataire_nom ?? ""),
    );

  // Les montants ne se mélangent jamais entre devises : un total par devise.
  const dev = (e: { devise: string | null }) => e.devise;
  const attendu = totauxParDevise(echeances, dev, (e) => e.montant_du);
  const encaisse = totauxParDevise(echeances, dev, (e) =>
    Math.min(e.total_paye, e.montant_du),
  );
  const resteTotal = totauxParDevise(echeances, dev, (e) => e.reste_du);
  const retards = echeances.filter((e) => e.statut === "en_retard");
  const montantRetard = totauxParDevise(retards, dev, (e) => e.reste_du);
  // Le taux compte les loyers entièrement réglés : il reste juste quelles que soient les devises.
  const payes = echeances.filter((e) => e.statut === "payee").length;
  const taux =
    echeances.length > 0 ? Math.round((payes / echeances.length) * 100) : 0;
  const compte = (c: string) =>
    c === "tout"
      ? echeances.length
      : echeances.filter((e) => e.statut === c).length;
  const visibles =
    filtre === "tout"
      ? echeances
      : echeances.filter((e) => e.statut === filtre);
  const jour = aujourdhui();

  // La façade : une fenêtre par bien, le loyer le plus urgent du mois décide de sa couleur.
  const fenetres: Fenetre[] = (biens ?? []).map((b) => {
    const e = echeances
      .filter((x) => x.bien_id === b.id)
      .sort((a, z) => ordreStatut[a.statut] - ordreStatut[z.statut])[0];
    return {
      id: b.id,
      bien: b.nom,
      locataire: e?.locataire_nom ?? null,
      du: e?.montant_du ?? 0,
      reste: e?.reste_du ?? 0,
      devise: e?.devise ?? null,
      statut: e?.statut ?? "libre",
      lien: `/tableau-de-bord/biens/${b.id}`,
    };
  });

  return (
    <>
      <EnTetePage
        titre="Ce mois-ci"
        description={`Les loyers de ${formaterMois(mois)}, les retards en premier.`}
        actions={<SelecteurMois mois={mois} base="/tableau-de-bord" />}
      />

      {!nbBaux ? (
        <Demarrage
          agenceOk={!!telAgence}
          bienOk
          locationOk={false}
          premierBien={biens?.[0]?.id}
        />
      ) : null}

      {error || generation.error ? (
        <div className="mb-4">
          <Message type="erreur">
            Une partie des données n&apos;a pas pu être chargée. Recharge la
            page.
          </Message>
        </div>
      ) : null}

      <dl className="mb-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <Chiffre
          libelle="Attendu"
          valeur={formaterTotaux(attendu)}
          detail={`${echeances.length} loyer${echeances.length > 1 ? "s" : ""}`}
        />
        <Chiffre
          libelle="Encaissé"
          valeur={formaterTotaux(encaisse)}
          detail={`Reste ${formaterTotaux(resteTotal)}`}
          ton="encre"
        />
        <Chiffre
          libelle="En retard"
          valeur={formaterTotaux(montantRetard)}
          detail={`${retards.length} locataire${retards.length > 1 ? "s" : ""}`}
          ton={retards.length ? "danger" : undefined}
          className={retards.length ? "order-first lg:order-none" : undefined}
        />
        <Chiffre
          libelle="Loyers réglés"
          valeur={`${taux} %`}
          detail={`${payes} sur ${echeances.length}`}
        >
          <div
            className="mt-2.5 h-1 overflow-hidden rounded-sm bg-surface-2"
            aria-hidden="true"
          >
            <div
              className="h-full bg-accent"
              style={{ width: `${Math.min(taux, 100)}%` }}
            />
          </div>
        </Chiffre>
      </dl>
      <section
        aria-label="La façade de ton agence"
        className="ombre-douce mb-8 rounded-[20px] border border-bordure bg-surface p-4 sm:p-6"
      >
        <Facade
          fenetres={fenetres}
          enseigne={nomAgence}
          colonnes={fenetres.length > 12 ? 6 : 4}
          taille="compacte"
        />
      </section>

      <nav
        aria-label="Filtrer par statut"
        className="-mx-4 mb-4 overflow-x-auto border-b border-bordure px-4 sm:mx-0 sm:px-0"
      >
        <ul className="flex gap-1">
          {FILTRES.map((f) => {
            const actif = filtre === f.cle;
            return (
              <li key={f.cle}>
                <Link
                  href={`/tableau-de-bord?mois=${cleMois(mois)}${f.cle === "tout" ? "" : `&filtre=${f.cle}`}`}
                  aria-current={actif ? "page" : undefined}
                  className={`-mb-px inline-flex min-h-11 items-center gap-1.5 border-b-2 px-3 text-[15px] whitespace-nowrap ${
                    actif
                      ? "border-accent font-medium text-texte"
                      : "border-transparent text-texte-doux hover:text-texte"
                  }`}
                >
                  {f.libelle}
                  <span className="chiffres rounded bg-surface-2 px-1.5 text-[13px] text-texte-doux">
                    {compte(f.cle)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {echeances.length === 0 ? (
        <EtatVide
          titre={`Aucun loyer pour ${formaterMois(mois)}`}
          texte="Aucun bail n'était en cours ce mois-là. Mets un bien en location pour voir ses loyers ici."
          actions={
            <LienBouton href="/tableau-de-bord/biens" variante="secondaire">
              Voir mes biens
            </LienBouton>
          }
        />
      ) : visibles.length === 0 ? (
        <Carte className="px-6 py-10 text-center text-sm text-texte-doux">
          Aucun loyer « {libellesStatut[filtre as Statut]} » ce mois-ci.
        </Carte>
      ) : (
        <Carte className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-4 border-b border-bordure bg-surface-2 px-4 py-2.5 text-xs font-medium text-texte-doux md:grid">
            <span>Locataire et bien</span>
            <span className="text-right">Dû</span>
            <span className="text-right">Reste</span>
            <span className="w-28">Statut</span>
          </div>
          <ul className="divide-y divide-bordure">
            {visibles.map((e) => {
              const nonPaye = e.statut !== "payee";
              const recu = dernierPaiement.get(e.id);
              const lienRecu = recu
                ? lienWhatsApp(
                    e.locataire_telephone,
                    messageRecu({
                      numero: String(recu.numero).padStart(5, "0"),
                      lien: `${base}/quittance/${recu.jeton_quittance}`,
                      agence: nomAgence,
                      locataire: e.locataire_nom ?? "",
                      montant: recu.montant,
                      devise: e.devise,
                      payeLe: recu.paye_le,
                      moyen: libellesMoyens[recu.moyen] ?? recu.moyen,
                      mois,
                      bien: e.bien_nom ?? "",
                      reste: e.reste_du,
                    }),
                  )
                : null;
              const lien = lienWhatsApp(
                e.locataire_telephone,
                messageRelance({
                  locataire: e.locataire_nom ?? "",
                  mois,
                  montant: e.reste_du,
                  devise: e.devise,
                  bien: e.bien_nom ?? "",
                  agence: nomAgence,
                }),
              );
              return (
                <li key={e.id} className="px-4 py-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{e.locataire_nom}</p>
                      <p className="truncate text-sm text-texte-doux">
                        <Link
                          href={`/tableau-de-bord/biens/${e.bien_id}`}
                          className="hover:underline"
                        >
                          {e.bien_nom}
                        </Link>
                        , {e.bien_quartier}
                      </p>
                      <p
                        className={`text-[13px] ${e.statut === "en_retard" ? "text-danger" : "text-texte-doux"}`}
                      >
                        {e.statut === "payee"
                          ? "Réglé"
                          : `À payer avant le ${formaterDate(e.date_limite ?? jour)}`}
                      </p>
                    </div>
                    <p className="chiffres text-right text-sm md:text-base">
                      <span className="text-texte-doux md:hidden">Dû </span>
                      {formaterMontant(e.montant_du, e.devise)}
                    </p>
                    <div className="md:hidden">
                      <BadgeStatut statut={e.statut} />
                    </div>
                    <p className="chiffres text-right text-sm font-medium md:text-base">
                      <span className="font-normal text-texte-doux md:hidden">
                        Reste{" "}
                      </span>
                      {formaterMontant(e.reste_du, e.devise)}
                    </p>
                    <div className="hidden w-28 md:block">
                      <BadgeStatut statut={e.statut} />
                    </div>
                  </div>

                  {nonPaye || lienRecu ? (
                    <div className="mt-3 flex flex-wrap items-start gap-2">
                      {nonPaye ? (
                        <>
                          <details className="group open:order-last open:basis-full">
                            <summary className="list-none [&::-webkit-details-marker]:hidden">
                              <span
                                className={`${styleBouton.secondaire} cursor-pointer group-open:bg-surface-2`}
                              >
                                Encaisser
                              </span>
                            </summary>
                            <div className="mt-3 rounded-lg border border-bordure bg-fond p-4">
                              <FormulaireEncaisser
                                echeanceId={e.id}
                                reste={e.reste_du}
                                devise={e.devise ?? "USD"}
                                aujourdhui={jour}
                              />
                            </div>
                          </details>
                          <a
                            href={lien}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styleBouton.secondaire}
                            aria-label={`Relancer ${e.locataire_nom} sur WhatsApp (${formaterTelephone(e.locataire_telephone)})`}
                          >
                            <IconeWhatsApp /> Relancer
                          </a>
                        </>
                      ) : null}
                      {lienRecu ? (
                        <a
                          href={lienRecu}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styleBouton.discret}
                          aria-label={`Envoyer le reçu à ${e.locataire_nom} sur WhatsApp`}
                        >
                          <IconeWhatsApp /> Envoyer la quittance
                        </a>
                      ) : null}
                      {recu ? (
                        <a
                          href={`/quittance/${recu.jeton_quittance}`}
                          target="_blank"
                          rel="noopener"
                          className={styleBouton.discret}
                        >
                          Quittance n°&nbsp;{String(recu.numero).padStart(5, "0")}
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Carte>
      )}

      {listeArrieres.length ? (
        <section aria-labelledby="titre-arrieres" className="mt-10">
          <h2 id="titre-arrieres" className="titre text-lg font-semibold">
            Arriérés des mois précédents
          </h2>
          <p className="mt-1 text-sm text-texte-doux">
            Ce qui reste dû avant {formaterMois(mois)}, locataire par locataire.
          </p>
          <Carte className="mt-3 overflow-hidden">
            <ul className="divide-y divide-bordure">
              {listeArrieres.map(([id, a]) => (
                <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{a.nom}</p>
                    <p className="text-[13px] text-texte-doux">
                      {a.mois} mois non soldé{a.mois > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="chiffres font-medium text-danger">{formaterTotaux(a.totaux)}</p>
                    <a
                      href={lienWhatsApp(
                        a.telephone,
                        `Bonjour ${a.nom.split(" ")[0]}, il reste ${formaterTotaux(a.totaux)} de loyers non réglés sur les mois précédents. Merci de nous contacter pour convenir du règlement. ${nomAgence}`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styleBouton.discret}
                      aria-label={`Relancer ${a.nom} pour ses arriérés sur WhatsApp`}
                    >
                      <IconeWhatsApp /> Relancer
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </Carte>
        </section>
      ) : null}

      {gerant ? (
        <aside className="mt-10 flex flex-col gap-3 rounded-2xl border border-dashed border-bordure-forte px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-texte-doux">
            {avecExemple
              ? "Tu regardes l'exemple Mbote Immo. Vide-le quand tu as vu ce qu'il fallait : tes propres biens restent."
              : "Envie de voir Loyo avec une agence pleine ? Charge l'exemple Mbote Immo, tu le videras en un geste."}
          </p>
          {avecExemple ? (
            <BoutonConfirmer
              action={viderExemple}
              question="Vider l'exemple Mbote Immo ? Ses biens, locataires et paiements seront supprimés. Tes propres données restent."
            >
              Vider l&apos;exemple
            </BoutonConfirmer>
          ) : (
            <BoutonConfirmer action={chargerExemple} variante="secondaire">
              Charger l&apos;exemple
            </BoutonConfirmer>
          )}
        </aside>
      ) : null}
    </>
  );
}

function Chiffre({
  libelle,
  valeur,
  detail,
  ton,
  className,
  children,
}: {
  className?: string;
  libelle: string;
  valeur: string;
  detail: string;
  ton?: "danger" | "encre";
  children?: React.ReactNode;
}) {
  const encre = ton === "encre";
  return (
    <div
      className={`min-w-0 rounded-2xl p-4 sm:p-5 ${className ?? ""} ${encre ? "bg-encre text-sur-encre" : "border border-bordure bg-surface"}`}
    >
      <dt className={`text-[13px] font-medium ${encre ? "text-sur-encre-doux" : "text-texte-doux"}`}>{libelle}</dt>
      <dd
        className={`titre chiffres mt-1 text-xl font-semibold tracking-[-0.02em] break-words sm:text-2xl ${ton === "danger" ? "text-danger" : ""}`}
      >
        {valeur}
      </dd>
      <dd className={`chiffres mt-0.5 text-xs ${encre ? "text-sur-encre-doux" : "text-texte-doux"}`}>{detail}</dd>
      {children}
    </div>
  );
}
