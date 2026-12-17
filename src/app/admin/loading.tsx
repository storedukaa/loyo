/** Chargement : squelettes à la forme de la page. */
export default function ChargementAdmin() {
  const bloc = "rounded-lg bg-surface-2 motion-safe:animate-pulse";
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div aria-hidden="true">
        <div className={`${bloc} h-7 w-52`} />
        <div className={`${bloc} mt-2 h-4 w-80 max-w-full`} />
        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-bordure bg-surface p-4">
              <div className={`${bloc} h-4 w-20`} />
              <div className={`${bloc} mt-3 h-7 w-16`} />
              <div className={`${bloc} mt-2 h-3 w-24`} />
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-bordure bg-surface p-4">
          <div className={`${bloc} h-40`} />
        </div>
        <div className="mt-4 space-y-2 rounded-xl border border-bordure bg-surface p-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={`${bloc} h-10`} />
          ))}
        </div>
      </div>
    </div>
  );
}
