import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { libellesEtat, libellesStatutPaiement, type Etat } from "@/lib/admin/etats";

/** Icônes de l'admin : toujours 18 px, trait 1.75. */
export function Icone({ icone: I, className }: { icone: LucideIcon; className?: string }) {
  return <I size={18} strokeWidth={1.75} aria-hidden="true" className={`shrink-0 ${className ?? ""}`} />;
}

// Paires texte/fond mesurées AA dans docs/design.md.
const stylesEtat: Record<Etat, { fond: string; point: string }> = {
  essai: { fond: "bg-accent-doux text-accent-texte", point: "bg-accent" },
  actif: { fond: "bg-succes-doux text-succes", point: "bg-succes" },
  expire_bientot: { fond: "bg-alerte-doux text-alerte", point: "bg-alerte" },
  expire: { fond: "bg-danger-doux text-danger", point: "bg-danger" },
  inactif: { fond: "bg-surface-2 text-texte-doux", point: "bg-texte-doux" },
};

function Pastille({ fond, point, children }: { fond: string; point: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12.5px] font-medium whitespace-nowrap ${fond}`}>
      <span className={`size-1.5 rounded-full ${point}`} aria-hidden="true" />
      {children}
    </span>
  );
}

export function BadgeEtat({ etat }: { etat: Etat }) {
  const s = stylesEtat[etat];
  return (
    <Pastille fond={s.fond} point={s.point}>
      {libellesEtat[etat]}
    </Pastille>
  );
}

const stylesPaiement: Record<string, { fond: string; point: string }> = {
  confirme: stylesEtat.actif,
  a_verifier: stylesEtat.expire_bientot,
  rejete: stylesEtat.expire,
};

export function BadgeStatutPaiement({ statut }: { statut: string }) {
  const s = stylesPaiement[statut] ?? stylesEtat.inactif;
  return (
    <Pastille fond={s.fond} point={s.point}>
      {libellesStatutPaiement[statut] ?? statut}
    </Pastille>
  );
}

export function BadgePlan({ plan }: { plan: string }) {
  return (
    <span className="text-[13px] whitespace-nowrap text-texte">{plan === "pro" ? "Agence" : "Découverte"}</span>
  );
}

/** Titre de page : sobre, sans formule creuse. */
export function TitreAdmin({ titre, description, actions }: { titre: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.025em] sm:text-[26px]">{titre}</h1>
        {description ? <p className="mt-1 max-w-2xl text-[14px] text-texte-doux">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

/** Panneau : bordure fine, pas d'ombre. */
export function Panneau({
  titre,
  action,
  children,
  className,
  sansMarge,
}: {
  titre?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  sansMarge?: boolean;
}) {
  return (
    <section className={`rounded-xl border border-bordure bg-surface ${className ?? ""}`}>
      {titre ? (
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-bordure px-4">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{titre}</h2>
          {action}
        </div>
      ) : null}
      <div className={sansMarge ? "" : "p-4"}>{children}</div>
    </section>
  );
}

/** État vide : une phrase utile + l'action suivante. */
export function VideAdmin({ texte, action }: { texte: string; action?: ReactNode }) {
  return (
    <div className="px-4 py-8 text-center">
      <p className="mx-auto max-w-sm text-[14px] text-texte-doux">{texte}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export const styleChamp =
  "min-h-11 w-full rounded-lg border border-bordure-forte bg-surface px-3 text-[15px] text-texte placeholder:text-texte-doux focus-visible:border-accent";
