type P = { className?: string };
const props = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const IconeMois = ({ className }: P) => (
  <svg {...props} className={className}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
export const IconeBiens = ({ className }: P) => (
  <svg {...props} className={className}>
    <path d="M4 10.5 12 4l8 6.5V20H4z" />
    <path d="M10 20v-5h4v5" />
  </svg>
);
export const IconeLocataires = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 19.5c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" />
    <path d="M16 5.2a3 3 0 0 1 0 5.6M18 14.9c1.3.7 2.2 2.2 2.5 4.6" />
  </svg>
);
export const IconeProprietaires = ({ className }: P) => (
  <svg {...props} className={className}>
    <circle cx="8" cy="12" r="3.5" />
    <path d="M11.5 12H21M17.5 12v3M20 12v2" />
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
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" />
  </svg>
);
export const IconeChevron = ({ className, sens }: P & { sens: "g" | "d" }) => (
  <svg {...props} className={className}>
    <path d={sens === "g" ? "m14.5 6-6 6 6 6" : "m9.5 6 6 6-6 6"} />
  </svg>
);
