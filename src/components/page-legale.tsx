import type { ReactNode } from "react";

export function PageLegale({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{titre}</h1>
      <div className="mt-8 flex flex-col gap-6 leading-relaxed text-texte-doux [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-texte">
        {children}
      </div>
    </article>
  );
}
