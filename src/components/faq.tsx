import { site } from "@/config/site";

export const questions = [
  {
    q: "Mes données sont-elles en sécurité ?",
    r: "Chaque agence a son propre espace. La base de données elle-même refuse qu'une agence lise, modifie ou relie une information qui appartient à une autre : ce n'est pas qu'une règle de l'application. Les données sont hébergées chez Supabase, en Europe (Paris).",
  },
  {
    q: "Est-ce que Loyo envoie les messages WhatsApp à ma place ?",
    r: "Non. Le bouton « Relancer » ouvre WhatsApp sur ton téléphone avec le message déjà écrit. Tu le relis et tu l'envoies toi-même, depuis ton numéro. Rien ne part sans toi.",
  },
  {
    q: "Le bailleur doit-il créer un compte ?",
    r: "Non. Il reçoit un lien secret qui montre seulement ses biens et l'état de leurs loyers. Si le lien circule trop, tu en génères un nouveau en un clic et l'ancien cesse de marcher.",
  },
  {
    q: "Les locataires peuvent-ils payer en ligne ?",
    r: "Pas encore. Loyo suit les paiements reçus par M-Pesa, Orange Money, Airtel Money, virement ou espèces : tu les enregistres en deux touches et la quittance numérotée part sur WhatsApp. Le paiement en ligne viendra ensuite.",
  },
  {
    q: "Loyo garde-t-il l'argent des loyers ou des garanties ?",
    r: "Jamais. L'argent va du locataire à l'agence, comme aujourd'hui. Loyo garde seulement la trace : qui a payé, combien, quand, comment.",
  },
  {
    q: "Et si mes loyers sont en dollars et d'autres en francs congolais ?",
    r: "Chaque bail a sa devise, USD ou CDF. Loyo ne mélange jamais les deux : les totaux sont donnés devise par devise.",
  },
  {
    q: "Y a-t-il un engagement ?",
    r: `Non. Le plan ${site.plans.gratuit.nom} est gratuit jusqu'à ${site.plans.gratuit.limiteBiens} biens, sans carte bancaire. Le plan ${site.plans.pro.nom} se paie au mois et s'arrête quand tu veux.`,
  },
  {
    q: "Mes agents peuvent-ils travailler avec moi ?",
    r: "Oui. Tu invites chaque agent ou gérant par un lien envoyé sur WhatsApp. Chacun a son propre compte, toute l'agence voit les mêmes loyers. Un agent encaisse et relance, mais ne supprime rien. Le journal montre qui a fait quoi.",
  },
  {
    q: "Je tiens tout dans un fichier Excel. Faut-il tout ressaisir ?",
    r: "Non. Copie ton tableau dans Excel et colle-le dans Loyo : les biens, les bailleurs et les baux en cours sont créés en une fois. Tu vois un aperçu avant d'importer, et les lignes incomplètes te sont signalées.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-bordure border-y border-bordure">
      {questions.map(({ q, r }) => (
        <details key={q} className="group py-1">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
            {q}
            <span className="text-texte-doux transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="pb-4 text-texte-doux">{r}</p>
        </details>
      ))}
    </div>
  );
}
