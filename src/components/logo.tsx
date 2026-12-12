type Props = { className?: string; avecMot?: boolean; taille?: number };

/** Symbole Loyo : une porte dont l'ouverture dessine un L, et sa poignée. */
export const CHEMIN_SYMBOLE =
  "M7 2h10a3 3 0 0 1 3 3v17H4V5a3 3 0 0 1 3-3Zm1 4v12h8v-3h-5V6H8Zm7.5 2.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z";

export function Symbole({ taille = 24, className }: { taille?: number; className?: string }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`fill-accent ${className ?? ""}`}
    >
      <path fillRule="evenodd" d={CHEMIN_SYMBOLE} />
    </svg>
  );
}

export function Logo({ className, avecMot = true, taille = 24 }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <Symbole taille={taille} />
      {avecMot ? (
        <span className="text-lg font-semibold tracking-tight text-texte">Loyo</span>
      ) : (
        <span className="sr-only">Loyo</span>
      )}
    </span>
  );
}
