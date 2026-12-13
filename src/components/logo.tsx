type Props = { className?: string; avecMot?: boolean; taille?: number; inverse?: boolean };

/**
 * Symbole Loyo : une façade de six fenêtres. Une seule est allumée, en cuivre :
 * le loyer reçu. C'est tout le produit, en un signe.
 */
export const FENETRES = [
  [6.5, 5.5],
  [13.5, 5.5],
  [6.5, 10.5],
  [13.5, 10.5],
  [6.5, 15.5],
  [13.5, 15.5],
] as const;
export const FENETRE_ALLUMEE = 3;

export function Symbole({ taille = 24, className, inverse = false }: { taille?: number; className?: string; inverse?: boolean }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect width="24" height="24" rx="6.5" className={inverse ? "fill-surface" : "fill-accent"} />
      {FENETRES.map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="4"
          height="3"
          rx="0.9"
          className={i === FENETRE_ALLUMEE ? "fill-cuivre-vif" : inverse ? "fill-accent" : "fill-surface"}
        />
      ))}
    </svg>
  );
}

export function Logo({ className, avecMot = true, taille = 26, inverse = false }: Props) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <Symbole taille={taille} inverse={inverse} />
      {avecMot ? (
        <span className={`titre text-[22px] leading-none font-semibold tracking-[-0.035em] ${inverse ? "text-sur-accent" : "text-texte"}`}>
          loyo
        </span>
      ) : (
        <span className="sr-only">Loyo</span>
      )}
    </span>
  );
}
