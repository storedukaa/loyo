import type { Metadata } from "next";
import { BoutonConfirmer, BoutonCopier } from "@/components/actions-client";
import { FormulaireInvitation } from "@/components/formulaire-equipe";
import { IconeWhatsApp } from "@/components/icones";
import { Carte, EnTetePage, styleBouton } from "@/components/ui";
import { exigerUtilisateur, lireProfil } from "@/lib/auth";
import { formaterDate } from "@/lib/format";
import { origine } from "@/lib/origine";
import { lienWhatsApp } from "@/lib/whatsapp";
import { annulerInvitation, changerRole, quitterEquipe, retirerMembre } from "./actions";

export const metadata: Metadata = { title: "Équipe" };

const ROLES: Record<string, string> = { gerant: "Gérant", agent: "Agent" };

const heure = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Kinshasa",
});

export default async function PageEquipe() {
  const { supabase, user } = await exigerUtilisateur();
  const { nomAgence, gerant, titulaire } = await lireProfil();

  if (!gerant) {
    return (
      <div className="max-w-xl">
        <EnTetePage titre="Équipe" description={`Tu fais partie de l'équipe de ${nomAgence}, comme agent.`} />
        <Carte className="p-4 sm:p-6">
          <p className="text-sm text-texte-doux">
            Les gérants gèrent l&apos;équipe et le journal. Si tu quittes l&apos;équipe, tu retrouves ton propre espace, vide.
          </p>
          <div className="mt-4">
            <BoutonConfirmer action={quitterEquipe} question={`Quitter l'équipe de ${nomAgence} ?`}>
              Quitter l&apos;équipe
            </BoutonConfirmer>
          </div>
        </Carte>
      </div>
    );
  }

  const [{ data: membres }, { data: invitations }, { data: journal }, base] = await Promise.all([
    supabase.from("membres").select("id, membre_id, role, email, cree_le").order("cree_le"),
    supabase
      .from("invitations")
      .select("id, role, jeton, expire_le")
      .is("utilisee_le", null)
      .gt("expire_le", new Date().toISOString())
      .order("cree_le", { ascending: false }),
    supabase.from("journal").select("id, auteur_email, detail, cree_le").order("cree_le", { ascending: false }).limit(60),
    origine(),
  ]);

  return (
    <div className="max-w-3xl">
      <EnTetePage
        titre="Équipe"
        description="Invite tes agents et tes gérants. Chacun a son compte, toute l'agence voit les mêmes loyers."
      />

      <Carte className="overflow-hidden">
        <ul className="divide-y divide-bordure">
          <li className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{titulaire ? `${user.email} (toi)` : "Titulaire du compte"}</p>
              <p className="text-sm text-texte-doux">Gérant, titulaire de {nomAgence}</p>
            </div>
          </li>
          {(membres ?? []).map((m) => {
            const moi = m.membre_id === user.id;
            return (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {m.email}
                    {moi ? " (toi)" : ""}
                  </p>
                  <p className="text-sm text-texte-doux">
                    {ROLES[m.role] ?? m.role}, depuis le {formaterDate(m.cree_le.slice(0, 10), true)}
                  </p>
                </div>
                {moi ? (
                  <BoutonConfirmer action={quitterEquipe} question={`Quitter l'équipe de ${nomAgence} ?`} variante="discret">
                    Quitter l&apos;équipe
                  </BoutonConfirmer>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <BoutonConfirmer
                      action={changerRole.bind(null, m.id, m.role === "gerant" ? "agent" : "gerant")}
                      question={`${m.email} devient ${m.role === "gerant" ? "agent" : "gérant"} ?`}
                      variante="discret"
                    >
                      {m.role === "gerant" ? "Passer agent" : "Passer gérant"}
                    </BoutonConfirmer>
                    <BoutonConfirmer
                      action={retirerMembre.bind(null, m.id)}
                      question={`Retirer ${m.email} de l'équipe ? Il n'aura plus accès aux données de l'agence.`}
                      variante="discret"
                    >
                      Retirer
                    </BoutonConfirmer>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Carte>

      <h2 className="mt-8 mb-3 text-base font-semibold">Inviter quelqu&apos;un</h2>
      <Carte className="p-4 sm:p-6">
        <FormulaireInvitation />
        {invitations?.length ? (
          <ul className="mt-6 flex flex-col gap-3 border-t border-bordure pt-4">
            {invitations.map((i) => {
              const lien = `${base}/rejoindre/${i.jeton}`;
              const message = `Bonjour, je t'invite à rejoindre ${nomAgence} sur Loyo pour suivre les loyers avec nous. Ouvre ce lien pour créer ton compte : ${lien}`;
              return (
                <li key={i.id} className="flex flex-col gap-2">
                  <p className="text-sm">
                    <span className="font-medium">Lien {ROLES[i.role]?.toLowerCase()}</span>
                    <span className="text-texte-doux">, valable jusqu&apos;au {formaterDate(i.expire_le.slice(0, 10), true)}, une seule fois</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a href={lienWhatsApp(null, message)} target="_blank" rel="noopener noreferrer" className={styleBouton.secondaire}>
                      <IconeWhatsApp /> Envoyer sur WhatsApp
                    </a>
                    <BoutonCopier texte={lien} libelle="Copier le lien" />
                    <BoutonConfirmer action={annulerInvitation.bind(null, i.id)} question="Annuler ce lien ?" variante="discret">
                      Annuler
                    </BoutonConfirmer>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </Carte>

      <h2 className="mt-8 mb-1 text-base font-semibold">Journal</h2>
      <p className="mb-3 text-sm text-texte-doux">Qui a fait quoi : encaissements, baux, garanties, charges, équipe.</p>
      <Carte className="overflow-hidden">
        {journal?.length ? (
          <ul className="divide-y divide-bordure">
            {journal.map((j) => (
              <li key={j.id} className="grid gap-0.5 px-4 py-2.5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                <p className="chiffres text-[13px] text-texte-doux">{heure.format(new Date(j.cree_le))}</p>
                <div className="min-w-0">
                  <p className="text-sm">{j.detail}</p>
                  <p className="truncate text-[13px] text-texte-doux">{j.auteur_email ?? "Système"}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-4 text-sm text-texte-doux">Les prochaines actions de l&apos;équipe s&apos;afficheront ici.</p>
        )}
      </Carte>
    </div>
  );
}
