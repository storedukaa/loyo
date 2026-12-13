/**
 * Icônes Loyo : trait 1.6, coins arrondis, grille 24.
 * Même langage que le symbole : des fenêtres, une façade, une clé.
 */
type P = { className?: string };
const props = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Ce mois-ci : un calendrier dont une case est cochée. */
export const IconeMois = ({ className }: P) => (
  <svg {...props} className={className}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M3.5 9.5h17M8.5 3v3.5M15.5 3v3.5" />
    <path d="m9 15 2 2 4-4" />
  </svg>
);
/** Biens : un immeuble à fenêtres, comme le symbole. */
export const IconeBiens = ({ className }: P) => (
  <svg {...props} className={className}>
    <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
    <path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01" strokeWidth="2.4" />
    <path d="M10.5 20.5v-3.5h3v3.5" />
  </svg>
);
/** Locataires : une clé. */
export const IconeLocataires = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="8" cy="12" r="3.75" />
    <path d="M11.75 12H20.5M17.5 12v3M20.5 12v2.25" />
  </svg>
);
/** Bailleurs : une personne et son reçu. */
export const IconeProprietaires = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="9" cy="8" r="3.25" />
    <path d="M3.5 19.5c.5-3 2.7-5 5.5-5 1.4 0 2.6.5 3.6 1.3" />
    <path d="M15 13.5h5.5v7l-1.4-1-1.3 1-1.4-1-1.4 1z" />
  </svg>
);
export const IconeWhatsApp = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6z" />
    <path d="M9.2 8.8c0 3 2.8 6 5.9 6l1-1.2-1.7-1-1 .7c-1-.4-2-1.4-2.4-2.4l.7-1-1-1.7z" />
  </svg>
);
export const IconeSortie = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14M10 16l-4-4 4-4M6 12h10" />
  </svg>
);
export const IconeChevron = ({ className, sens }: P & { sens: "g" | "d" }) => (
  <svg {...props} className={className}>
    <path d={sens === "g" ? "m14.5 6-6 6 6 6" : "m9.5 6 6 6-6 6"} />
  </svg>
);
