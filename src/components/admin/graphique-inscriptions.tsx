import { dateFr } from "@/lib/admin/temps";

/**
 * Inscriptions des 30 derniers jours, en barres (SVG fait main).
 * La barre du jour est en cuivre : la fenêtre allumée du logo.
 * Les textes restent en HTML pour garder une taille lisible à 375 px.
 */
export function GraphiqueInscriptions({ jours }: { jours: { jour: string; n: number }[] }) {
  const max = Math.max(1, ...jours.map((j) => j.n));
  const total = jours.reduce((t, j) => t + j.n, 0);
  const L = 300;
  const H = 100;
  const pas = L / jours.length;
  const largeur = pas * 0.62;
  const libelleJour = (j: string) => dateFr(`${j}T12:00:00Z`).replace(/ \d{4}$/, "");

  return (
    <figure>
      <div className="relative">
        <span className="chiffres absolute top-0 right-0 -translate-y-1/2 bg-surface pl-1.5 text-[11.5px] text-texte-doux">{max}</span>
        <svg
          viewBox={`0 0 ${L} ${H}`}
          preserveAspectRatio="none"
          className="block h-36 w-full"
          role="img"
          aria-label={`${total} inscription${total > 1 ? "s" : ""} sur les 30 derniers jours, au plus ${max} en un jour.`}
        >
          <line x1="0" x2={L} y1="0.5" y2="0.5" className="stroke-bordure" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2={L} y1={H - 0.5} y2={H - 0.5} className="stroke-bordure-forte" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {jours.map((j, i) => {
            const h = j.n === 0 ? 1.5 : Math.max(3, (H * j.n) / max);
            const aujourdhui = i === jours.length - 1;
            return (
              <rect
                key={j.jour}
                x={i * pas + (pas - largeur) / 2}
                y={H - h}
                width={largeur}
                height={h}
                className={j.n === 0 ? "fill-bordure" : aujourdhui ? "fill-cuivre-vif" : "fill-accent"}
              >
                <title>{`${libelleJour(j.jour)} : ${j.n} inscription${j.n > 1 ? "s" : ""}`}</title>
              </rect>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex justify-between text-[12px] text-texte-doux">
        <span>{libelleJour(jours[0].jour)}</span>
        <span>Aujourd&apos;hui</span>
      </div>
      <figcaption className="sr-only">
        {jours
          .filter((j) => j.n > 0)
          .map((j) => `${libelleJour(j.jour)} : ${j.n}`)
          .join(", ") || "Aucune inscription sur la période."}
      </figcaption>
    </figure>
  );
}
