"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CalendarPlus, CircleCheck, PauseCircle, Repeat } from "lucide-react";
import { activer30Jours, changerPlan, prolonger30Jours, suspendre } from "@/app/admin/actions";
import { styleBouton } from "@/components/ui";
import type { EtatFormulaire } from "@/lib/validation";
import { Icone, styleChamp } from "./ui-admin";

type Action = (etat: EtatFormulaire, form: FormData) => Promise<EtatFormulaire>;

/** Un bouton qui ouvre une fenêtre de confirmation. La fenêtre dit ce qui va se passer. */
function ActionConfirmee({
  libelle,
  icone,
  titre,
  explication,
  confirmer,
  action,
  clientId,
  variante = "secondaire",
  compact,
  children,
}: {
  libelle: string;
  icone: typeof CircleCheck;
  titre: string;
  explication: ReactNode;
  confirmer: string;
  action: Action;
  clientId: string;
  variante?: "principal" | "secondaire" | "danger";
  compact?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitre = useId();
  const [etat, envoyer, enCours] = useActionState(action, {});
  const [ouvert, setOuvert] = useState(false);

  // Fermer la fenêtre après un succès ; le message reste visible sous les boutons.
  useEffect(() => {
    if (etat.succes) ref.current?.close();
  }, [etat]);

  return (
    <div className="contents">
      <button
        type="button"
        className={`${styleBouton[variante]} ${compact ? "min-h-10 px-3 text-[14px]" : ""}`}
        onClick={() => {
          setOuvert(true);
          ref.current?.showModal();
        }}
      >
        <Icone icone={icone} />
        {libelle}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={idTitre}
        onClose={() => setOuvert(false)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-bordure bg-surface p-0 text-texte backdrop:bg-encre/40"
      >
        {ouvert ? (
          <form action={envoyer} className="p-5">
            <input type="hidden" name="client" value={clientId} />
            <h2 id={idTitre} className="text-[17px] font-semibold">
              {titre}
            </h2>
            <div className="mt-2 text-[14px] text-texte-doux">{explication}</div>
            {children ? <div className="mt-4 space-y-3">{children}</div> : null}
            {etat.erreur ? (
              <p role="alert" className="mt-4 rounded-lg bg-danger-doux px-3 py-2 text-[13.5px] text-danger">
                {etat.erreur}
              </p>
            ) : null}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" className={styleBouton.secondaire} onClick={() => ref.current?.close()}>
                Annuler
              </button>
              <button type="submit" disabled={enCours} className={variante === "danger" ? styleBouton.danger : styleBouton.principal}>
                {enCours ? "Un instant…" : confirmer}
              </button>
            </div>
          </form>
        ) : null}
      </dialog>
      {etat.succes ? (
        <p role="status" className="basis-full text-[13.5px] text-succes">
          {etat.succes}
        </p>
      ) : null}
    </div>
  );
}

export function ActionsAbonnement({
  clientId,
  nomAgence,
  plan,
  finPeriode,
  compact,
}: {
  clientId: string;
  nomAgence: string;
  plan: string;
  finPeriode: string | null;
  compact?: boolean;
}) {
  const fin = finPeriode && new Date(finPeriode) > new Date() ? new Date(finPeriode) : null;
  const finTexte = fin
    ? new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Kinshasa", day: "numeric", month: "short", year: "numeric" }).format(fin)
    : null;

  return (
    <div className="flex flex-wrap gap-2">
      <ActionConfirmee
        libelle="Activer 30 jours"
        icone={CircleCheck}
        variante="principal"
        compact={compact}
        clientId={clientId}
        action={activer30Jours}
        titre={`Activer ${nomAgence} pour 30 jours`}
        confirmer="Activer 30 jours"
        explication={
          <>
            L&apos;agence passe sur le plan Agence
            {finTexte ? <> ; 30 jours s&apos;ajoutent à la fin actuelle ({finTexte})</> : <> pour 30 jours à partir d&apos;aujourd&apos;hui</>}.
            Un paiement « manuel » est enregistré avec cette référence, et l&apos;action est notée dans le journal.
          </>
        }
      >
        <label className="block">
          <span className="text-[13.5px] font-medium">Référence du paiement</span>
          <input name="reference" required minLength={2} maxLength={80} autoComplete="off" placeholder="Ex. : M-Pesa QX71BH2K" className={`${styleChamp} mt-1`} />
        </label>
        <label className="block">
          <span className="text-[13.5px] font-medium">Montant reçu (USD)</span>
          <input name="montant" inputMode="decimal" defaultValue="49" required className={`${styleChamp} chiffres mt-1`} />
        </label>
      </ActionConfirmee>

      <ActionConfirmee
        libelle="Prolonger de 30 jours"
        icone={CalendarPlus}
        compact={compact}
        clientId={clientId}
        action={prolonger30Jours}
        titre="Prolonger de 30 jours"
        confirmer="Prolonger"
        explication={
          <>
            {finTexte ? <>La fin passe du {finTexte} à 30 jours plus tard.</> : <>Le plan Agence s&apos;ouvre pour 30 jours à partir d&apos;aujourd&apos;hui.</>}{" "}
            Aucun paiement n&apos;est enregistré : c&apos;est un geste commercial, noté dans le journal.
          </>
        }
      />

      <ActionConfirmee
        libelle="Changer de plan"
        icone={Repeat}
        compact={compact}
        clientId={clientId}
        action={changerPlan}
        titre="Changer de plan"
        confirmer="Changer de plan"
        explication={
          <>
            Le plan change tout de suite, sans toucher à la date de fin. Sans date de fin en cours, le plan Agence reste inactif :
            utilise plutôt « Activer 30 jours ».
          </>
        }
      >
        <label className="block">
          <span className="text-[13.5px] font-medium">Nouveau plan</span>
          <select name="plan" defaultValue={plan === "pro" ? "gratuit" : "pro"} className={`${styleChamp} mt-1`}>
            <option value="gratuit">Découverte (gratuit, 5 biens)</option>
            <option value="pro">Agence (49 USD par mois, 60 biens)</option>
          </select>
        </label>
      </ActionConfirmee>

      <ActionConfirmee
        libelle="Suspendre"
        icone={PauseCircle}
        variante="danger"
        compact={compact}
        clientId={clientId}
        action={suspendre}
        titre={`Suspendre ${nomAgence}`}
        confirmer="Suspendre"
        explication={
          <>
            L&apos;agence repasse tout de suite en Découverte (5 biens). Ses données restent intactes. Pour la réactiver, utilise « Activer
            30 jours ».
          </>
        }
      >
        <label className="block">
          <span className="text-[13.5px] font-medium">Motif (facultatif)</span>
          <input name="motif" maxLength={300} className={`${styleChamp} mt-1`} placeholder="Ex. : paiement non reçu" />
        </label>
      </ActionConfirmee>
    </div>
  );
}
