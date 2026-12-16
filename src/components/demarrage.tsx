import Link from "next/link";
import { IconeCoche } from "@/components/icones";

type Etape = { titre: string; texte: string; lien: string; action: string; faite: boolean };

/** Le démarrage en 3 étapes : l'agence, un bien et son bailleur, la location. */
export function Demarrage({
  agenceOk,
  bienOk,
  locationOk,
  premierBien,
}: {
  agenceOk: boolean;
  bienOk: boolean;
  locationOk: boolean;
  premierBien?: string;
}) {
  const etapes: Etape[] = [
    {
      titre: "Ton agence",
      texte: "Nom, téléphone, adresse : ils figurent sur chaque quittance.",
      lien: "/tableau-de-bord/agence",
      action: "Compléter",
      faite: agenceOk,
    },
    {
      titre: "Un bien et son bailleur",
      texte: "L'appartement, la villa ou le bureau, et à qui il appartient.",
      lien: "/tableau-de-bord/biens/nouveau",
      action: "Ajouter un bien",
      faite: bienOk,
    },
    {
      titre: "La location",
      texte: "Le locataire, le loyer, la devise et le jour d'échéance.",
      lien: premierBien ? `/tableau-de-bord/biens/${premierBien}/louer` : "/tableau-de-bord/biens",
      action: "Mettre en location",
      faite: locationOk,
    },
  ];
  const prochaine = etapes.findIndex((e) => !e.faite);
  const faites = etapes.filter((e) => e.faite).length;

  return (
    <section
      aria-labelledby="demarrage-titre"
      className="ombre-douce mb-6 rounded-[20px] border border-bordure bg-surface p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="demarrage-titre" className="text-lg font-semibold">
          Démarre en 3 étapes
        </h2>
        <p className="chiffres text-sm text-texte-doux">{faites} sur 3</p>
      </div>
      <ol className="mt-4 grid gap-3 md:grid-cols-3">
        {etapes.map((e, i) => {
          const active = i === prochaine;
          return (
            <li
              key={e.titre}
              className={`flex flex-col rounded-2xl border p-4 ${
                active ? "border-accent bg-accent-doux" : "border-bordure bg-fond"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`chiffres grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                    e.faite ? "bg-accent text-sur-accent" : active ? "bg-surface text-accent-texte" : "bg-surface-2 text-texte-doux"
                  }`}
                >
                  {e.faite ? <IconeCoche className="size-4" /> : i + 1}
                </span>
                <h3 className="font-medium">
                  {e.titre}
                  {e.faite ? <span className="sr-only"> (faite)</span> : null}
                </h3>
              </div>
              <p className="mt-2 flex-1 text-sm text-texte-doux">{e.texte}</p>
              {!e.faite ? (
                <Link
                  href={e.lien}
                  className={`mt-3 inline-flex min-h-11 items-center text-[15px] font-medium ${
                    active ? "text-accent-texte underline underline-offset-4" : "text-texte-doux hover:text-texte"
                  }`}
                >
                  {e.action}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
