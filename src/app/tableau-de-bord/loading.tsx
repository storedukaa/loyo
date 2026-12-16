/** Chargement : la silhouette de la page, pour que rien ne saute à l'arrivée des chiffres. */
export default function Chargement() {
  const bloc = "rounded-2xl bg-surface-2 motion-safe:animate-pulse";
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Chargement des loyers…</span>
      <div aria-hidden="true">
        <div className={`${bloc} h-9 w-48`} />
        <div className={`${bloc} mt-3 h-4 w-72 max-w-full`} />
        <div className="mt-8 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`${bloc} h-24`} />
          ))}
        </div>
        <div className={`${bloc} mt-4 h-56`} />
        <div className="mt-8 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${bloc} h-16`} />
          ))}
        </div>
      </div>
    </div>
  );
}
