import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { libellesStatut, type Statut } from "@/lib/statuts";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-[background-color,box-shadow,transform] duration-150 disabled:opacity-60 disabled:cursor-not-allowed";

export const styleBouton = {
  principal: `${base} bg-accent text-sur-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(16_25_21/0.18)] hover:bg-accent-survol active:translate-y-px`,
  secondaire: `${base} border border-bordure-forte bg-surface text-texte shadow-[0_1px_2px_rgb(16_25_21/0.06)] hover:bg-surface-2`,
  discret: `${base} text-texte-doux hover:bg-surface-2 hover:text-texte`,
  danger: `${base} border border-bordure-forte bg-surface text-danger hover:bg-danger-doux`,
} as const;

export function LienBouton({
  variante = "principal",
  className,
  ...props
}: ComponentProps<typeof Link> & { variante?: keyof typeof styleBouton }) {
  return <Link {...props} className={`${styleBouton[variante]} ${className ?? ""}`} />;
}

const stylesStatut: Record<Statut, string> = {
  payee: "bg-succes-doux text-succes",
  partielle: "bg-alerte-doux text-alerte",
  en_retard: "bg-danger-doux text-danger",
  a_venir: "bg-surface-2 text-texte-doux",
  libre: "bg-surface-2 text-texte-doux",
};

const pastilles: Record<Statut, string> = {
  payee: "bg-succes",
  partielle: "bg-alerte",
  en_retard: "bg-danger",
  a_venir: "bg-texte-doux",
  libre: "bg-bordure-forte",
};

/** Badge de statut : couleur + texte (jamais la couleur seule). */
export function BadgeStatut({ statut }: { statut: Statut }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap ${stylesStatut[statut]}`}
    >
      <span className={`size-1.5 rounded-full ${pastilles[statut]}`} aria-hidden="true" />
      {libellesStatut[statut]}
    </span>
  );
}

export function EnTetePage({
  titre,
  description,
  actions,
}: {
  titre: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.03em] sm:text-[32px]">{titre}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-[15px] text-texte-doux">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Carte({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-bordure bg-surface shadow-[0_1px_2px_rgb(13_42_34/0.04)] ${className ?? ""}`}>{children}</div>
  );
}

export function EtatVide({
  titre,
  texte,
  actions,
}: {
  titre: string;
  texte: string;
  actions?: ReactNode;
}) {
  return (
    <Carte className="px-6 py-12 sm:px-10">
      <h2 className="text-xl font-semibold">{titre}</h2>
      <p className="mt-2 max-w-lg text-[15px] text-texte-doux">{texte}</p>
      {actions ? <div className="mt-6 flex flex-wrap gap-2">{actions}</div> : null}
    </Carte>
  );
}

export function Message({ type, children }: { type: "erreur" | "succes" | "info"; children: ReactNode }) {
  const s =
    type === "erreur"
      ? "bg-danger-doux text-danger"
      : type === "succes"
        ? "bg-succes-doux text-succes"
        : "bg-accent-doux text-accent-texte";
  return (
    <p role={type === "erreur" ? "alert" : "status"} className={`rounded-lg px-3 py-2.5 text-sm ${s}`}>
      {children}
    </p>
  );
}
