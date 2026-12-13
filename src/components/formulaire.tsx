"use client";

import { createContext, useActionState, useContext, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { EtatFormulaire } from "@/lib/validation";
import { Message, styleBouton } from "./ui";

type Action = (etat: EtatFormulaire, form: FormData) => Promise<EtatFormulaire>;

const ContexteEtat = createContext<EtatFormulaire>({});

/** Formulaire relié à une Server Action, avec messages d'erreur par champ. */
export function Formulaire({
  action,
  children,
  className,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
}) {
  const [etat, envoyer] = useActionState(action, {});
  return (
    <ContexteEtat.Provider value={etat}>
      <form action={envoyer} className={className ?? "flex flex-col gap-4"} noValidate>
        {etat.erreur ? (
          <div className="col-span-full">
            <Message type="erreur">{etat.erreur}</Message>
          </div>
        ) : null}
        {etat.succes ? (
          <div className="col-span-full">
            <Message type="succes">{etat.succes}</Message>
          </div>
        ) : null}
        {children}
      </form>
    </ContexteEtat.Provider>
  );
}

const styleChamp =
  "min-h-11 w-full rounded-md border bg-surface px-3 text-base text-texte placeholder:text-texte-doux sm:text-sm";

export function Champ({
  nom,
  libelle,
  aide,
  type = "text",
  defaut,
  placeholder,
  requis,
  inputMode,
  autoComplete,
  min,
  max,
  className,
}: {
  nom: string;
  libelle: string;
  aide?: string;
  type?: string;
  defaut?: string | number | null;
  placeholder?: string;
  requis?: boolean;
  inputMode?: "text" | "numeric" | "tel" | "email";
  autoComplete?: string;
  min?: string | number;
  max?: string | number;
  className?: string;
}) {
  const etat = useContext(ContexteEtat);
  const erreur = etat.champs?.[nom];
  const id = `champ-${nom}`;
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {libelle}
        {requis ? null : <span className="font-normal text-texte-doux"> (facultatif)</span>}
      </label>
      <input
        id={id}
        name={nom}
        type={type}
        defaultValue={defaut ?? undefined}
        placeholder={placeholder}
        required={requis}
        inputMode={inputMode}
        autoComplete={autoComplete}
        spellCheck={type === "email" || type === "password" ? false : undefined}
        min={min}
        max={max}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? `${id}-erreur` : aide ? `${id}-aide` : undefined}
        className={`${styleChamp} ${erreur ? "border-danger" : "border-bordure-forte"}`}
      />
      {erreur ? (
        <p id={`${id}-erreur`} className="text-sm text-danger">
          {erreur}
        </p>
      ) : aide ? (
        <p id={`${id}-aide`} className="text-xs text-texte-doux">
          {aide}
        </p>
      ) : null}
    </div>
  );
}

export function Choix({
  nom,
  libelle,
  options,
  defaut,
  requis = true,
  vide,
  onChange,
}: {
  nom: string;
  libelle: string;
  options: { valeur: string; libelle: string }[];
  defaut?: string | null;
  requis?: boolean;
  vide?: string;
  onChange?: (valeur: string) => void;
}) {
  const etat = useContext(ContexteEtat);
  const erreur = etat.champs?.[nom];
  const id = `champ-${nom}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {libelle}
        {requis ? null : <span className="font-normal text-texte-doux"> (facultatif)</span>}
      </label>
      <select
        id={id}
        name={nom}
        defaultValue={defaut ?? ""}
        onChange={onChange ? (ev) => onChange(ev.target.value) : undefined}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? `${id}-erreur` : undefined}
        className={`${styleChamp} ${erreur ? "border-danger" : "border-bordure-forte"}`}
      >
        {vide !== undefined ? <option value="">{vide}</option> : null}
        {options.map((o) => (
          <option key={o.valeur} value={o.valeur}>
            {o.libelle}
          </option>
        ))}
      </select>
      {erreur ? (
        <p id={`${id}-erreur`} className="text-sm text-danger">
          {erreur}
        </p>
      ) : null}
    </div>
  );
}

export function BoutonEnvoi({
  children,
  variante = "principal",
  className,
  enCours = "Un instant…",
}: {
  children: ReactNode;
  variante?: keyof typeof styleBouton;
  className?: string;
  enCours?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${styleBouton[variante]} ${className ?? ""}`}>
      {pending ? enCours : children}
    </button>
  );
}
