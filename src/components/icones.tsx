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
/** Quittance : un reçu à souche dentelée, une ligne cochée. */
export const IconeQuittance = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z" />
    <path d="M9 8.5h6M9 12h3.5" />
    <path d="m12.5 15 1.5 1.5 2.5-2.5" />
  </svg>
);
/** Relance : une bulle de message avec un point d'attention. */
export const IconeRelance = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M20 12a7.5 7.5 0 0 1-11 6.6L4.5 20l1.3-4.1A7.5 7.5 0 1 1 20 12z" />
    <path d="M12.5 8.5v3.5M12.5 15h.01" strokeWidth="2" />
  </svg>
);
/** Bailleur à l'étranger : un globe et un méridien. */
export const IconeGlobe = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z" />
  </svg>
);
/** Deux devises : deux pièces qui se chevauchent. */
export const IconeDevises = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="9" cy="10" r="5.5" />
    <path d="M14.4 9.2A5.5 5.5 0 1 1 9.8 15.4" />
    <path d="M9 7.8v4.4" />
  </svg>
);
/** Garantie : un bouclier coché. */
export const IconeGarantie = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </svg>
);
/** Journal : un carnet aux lignes signées. */
export const IconeJournal = ({ className }: P) => (
  <svg {...props} className={className}>
    <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </svg>
);
/** Import : un tableau et une flèche qui entre. */
export const IconeImport = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M4 9.5V6a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 6v11.5a2.5 2.5 0 0 1-2.5 2.5H13" />
    <path d="M4 9h16M10 3.5V9" />
    <path d="M3.5 17h6m-2.5-2.5L9.5 17 7 19.5" />
  </svg>
);
export const IconeCoche = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth="2" />
  </svg>
);
export const IconeLecture = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M10.2 8.8v6.4l5-3.2z" fill="currentColor" stroke="none" />
  </svg>
);
export const IconeCourrier = ({ className }: P) => (
  <svg {...props} className={className}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
    <path d="m4.5 7 7.5 6 7.5-6" />
  </svg>
);
