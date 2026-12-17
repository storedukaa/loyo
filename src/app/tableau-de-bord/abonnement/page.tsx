import type { Metadata } from "next";
import { BoutonEnvoi, Formulaire } from "@/components/formulaire";
import { Carte, EnTetePage, LienBouton, Message } from "@/components/ui";
import { site } from "@/config/site";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { formaterDate, formaterMontant } from "@/lib/format";
import { modeTest, saspayActif, tarifMensuel } from "@/lib/saspay";
import { payerAvecSaspay } from "./actions";
import { Rafraichir } from "./rafraichir";

export const metadata: Metadata = { title: "Abonnement" };

export default async function PageAbonnement({ searchParams }: { searchParams: Promise<{ retour?: string }> }) {
  const { supabase } = await exigerUtilisateur();
  const { agenceId, gerant } = await lireProfil();
  const { retour } = await searchParams;

  const [{ data: abo }, { data: sessions }] = await Promise.all([
    supabase.from("abonnements").select("plan, etat, fin_periode").eq("user_id", agenceId).maybeSingle(),
    supabase
      .from("sessions_saspay")
      .select("id, montant, devise, statut, cree_le, payee_le")
      .eq("user_id", agenceId)
      .order("cree_le", { ascending: false })
      .limit(24),
  ]);

  const maintenant = new Date().getTime();
  const fin = abo?.fin_periode ? new Date(abo.fin_periode) : null;
  const actif = abo?.etat !== "suspendu" && abo?.plan === "pro" && fin !== null && fin.getTime() > maintenant;
  const derniere = sessions?.[0];
  const enAttente =
    retour === "1" && derniere?.statut === "en_attente" && maintenant - new Date(derniere.cree_le).getTime() < 3600_000;
  const confirmee =
    retour === "1" && derniere?.statut === "payee" && maintenant - new Date(derniere.payee_le ?? 0).getTime() < 3600_000;
  const payees = (sessions ?? []).filter((s) => s.statut === "payee");
  const { montant, devise } = tarifMensuel();
  const ouvert = saspayActif();

  return (
    <div className="max-w-xl">
      <EnTetePage titre="Abonnement" description={`Plan ${site.plans.pro.nom} : ${site.plans.pro.limiteBiens} biens, l'équipe, les reversements.`} />

      {enAttente ? (
        <div className="mb-4">
          <Message type="info">On attend la confirmation de SaSPay. Cette page se met à jour toute seule.</Message>
          <Rafraichir />
        </div>
      ) : null}
      {confirmee ? (
        <div className="mb-4">
          <Message type="succes">Paiement reçu. Ton plan {site.plans.pro.nom} est actif.</Message>
        </div>
      ) : null}

      <Carte className="p-4 sm:p-6">
        <h2 className="text-sm font-medium text-texte-doux">Plan actuel</h2>
        {actif && fin ? (
          <>
            <p className="mt-1 text-lg font-semibold">{site.plans.pro.nom}</p>
            <p className="text-sm text-texte-doux">Actif jusqu&apos;au {formaterDate(fin.toISOString().slice(0, 10), true)}.</p>
          </>
        ) : (
          <>
            <p className="mt-1 text-lg font-semibold">{site.plans.gratuit.nom}</p>
            <p className="text-sm text-texte-doux">Jusqu&apos;à {site.plans.gratuit.limiteBiens} biens.</p>
          </>
        )}
      </Carte>

      <Carte className="mt-4 p-4 sm:p-6">
        <h2 className="font-semibold">{actif ? "Prolonger de 30 jours" : `Passer au plan ${site.plans.pro.nom}`}</h2>
        <p className="mt-1 text-sm text-texte-doux">
          <span className="chiffres font-medium text-texte">{formaterMontant(montant, devise)}</span> pour 30 jours. Tu paies en
          Mobile Money ou par carte sur la page sécurisée de SaSPay. Le plan s&apos;active dès que le paiement est confirmé
          {actif ? " ; les 30 jours s'ajoutent à ta date de fin." : "."}
        </p>
        {!ouvert ? (
          <div className="mt-4">
            <Message type="info">Le paiement en ligne ouvre bientôt. En attendant, écris-nous : on active ton plan à la main.</Message>
            <LienBouton href={`mailto:${site.contact}`} variante="secondaire" className="mt-3">
              Écrire au fondateur
            </LienBouton>
          </div>
        ) : gerant ? (
          <Formulaire action={payerAvecSaspay} className="mt-4 flex flex-col gap-3">
            <input type="hidden" name="confirmer" value="oui" />
            {modeTest() ? <Message type="info">Mode test : aucun argent réel ne sera débité.</Message> : null}
            <div>
              <BoutonEnvoi enCours="Ouverture de la page de paiement…">Payer {formaterMontant(montant, devise)}</BoutonEnvoi>
            </div>
          </Formulaire>
        ) : (
          <p className="mt-4 text-sm text-texte-doux">Seul un gérant de l&apos;agence peut payer l&apos;abonnement.</p>
        )}
      </Carte>

      {payees.length > 0 ? (
        <Carte className="mt-4 p-4 sm:p-6">
          <h2 className="font-semibold">Paiements</h2>
          <ul className="mt-3 divide-y divide-bordure">
            {payees.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>{formaterDate((s.payee_le ?? s.cree_le).slice(0, 10), true)}</span>
                <span className="chiffres font-medium">{formaterMontant(s.montant, s.devise)}</span>
              </li>
            ))}
          </ul>
        </Carte>
      ) : null}
    </div>
  );
}
