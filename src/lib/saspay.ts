import "server-only";
import { site } from "@/config/site";

/**
 * SaSPay (https://docs.saspay.me) : paiement du plan Agence en Mobile Money ou par carte,
 * sur la page de paiement hébergée par SaSPay.
 *
 * Variables d'environnement (serveur uniquement, jamais NEXT_PUBLIC_) :
 * - SASPAY_SECRET_KEY : clé secrète SaSPay (sk_test_… en test, sk_live_… en production).
 * - SASPAY_DEVISE : facultatif, « USD » (défaut) ou « CDF ».
 * - SASPAY_MONTANT : facultatif, prix d'un mois dans cette devise (défaut : prix du plan Agence).
 * Le secret de signature du webhook ne vit pas ici : il est rangé dans Supabase Vault
 * (nom « saspay_webhook_secret ») et vérifié par la base.
 */

type Devise = "USD" | "CDF";

export function saspayActif(): boolean {
  return /^sk_(test|live)_/.test(process.env.SASPAY_SECRET_KEY ?? "");
}

function cle(): string {
  const k = process.env.SASPAY_SECRET_KEY ?? "";
  if (!/^sk_(test|live)_/.test(k)) throw new Error("SASPAY_SECRET_KEY manquante ou invalide.");
  return k;
}

/** Une clé de test parle au bac à sable, une clé live à la production. */
function baseUrl(): string {
  return cle().startsWith("sk_test_") ? "https://sandbox-api.saspay.me/api/v1" : "https://api.saspay.me/api/v1";
}

export function modeTest(): boolean {
  return (process.env.SASPAY_SECRET_KEY ?? "").startsWith("sk_test_");
}

/** Prix d'un mois du plan Agence, tel qu'il est demandé à SaSPay. */
export function tarifMensuel(): { montant: number; devise: Devise } {
  const devise: Devise = process.env.SASPAY_DEVISE?.trim().toUpperCase() === "CDF" ? "CDF" : "USD";
  const brut = Number(process.env.SASPAY_MONTANT);
  const montant = Number.isFinite(brut) && brut > 0 && brut <= 100000 ? Math.round(brut * 100) / 100 : site.plans.pro.prix;
  return { montant, devise };
}

class ErreurSaspay extends Error {
  constructor(
    public statut: number,
    public code: string,
  ) {
    super(`SaSPay ${statut} ${code}`);
  }
}

async function appel<T>(chemin: string, init?: { method?: string; corps?: unknown }): Promise<T> {
  const rep = await fetch(`${baseUrl()}${chemin}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${cle()}`,
      Accept: "application/json",
      ...(init?.corps ? { "Content-Type": "application/json" } : {}),
    },
    body: init?.corps ? JSON.stringify(init.corps) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const texte = await rep.text();
  let json: unknown = null;
  try {
    json = texte ? JSON.parse(texte) : null;
  } catch {
    json = null;
  }
  const env = (json ?? {}) as { success?: boolean; code?: string; data?: unknown; error?: { code?: string } };
  if (!rep.ok || env.success === false) {
    throw new ErreurSaspay(rep.status, env.error?.code ?? env.code ?? "erreur");
  }
  // Enveloppe { success, code, data } ; on accepte aussi un objet nu.
  return (env.data ?? json) as T;
}

type SessionCree = { id: string; checkout_url: string; status: string };

/** Ouvre une session de paiement hébergée et renvoie son id et l'adresse où envoyer le client. */
export async function creerSession(o: {
  montant: number;
  devise: Devise;
  email: string;
  nom: string;
  telephone: string | null;
  retour: string;
  agenceId: string;
}): Promise<SessionCree> {
  const s = await appel<SessionCree>("/checkout-sessions/", {
    method: "POST",
    corps: {
      amount: o.montant.toFixed(2),
      currency: o.devise,
      customer_email: o.email,
      customer_name: o.nom.slice(0, 120),
      customer_phone: o.telephone ?? "",
      country: "CD",
      description: `Loyo, plan ${site.plans.pro.nom}, 30 jours`,
      return_url: o.retour,
      metadata: { agence: o.agenceId, plan: "pro", jours: 30 },
    },
  });
  if (!s?.id || !s.checkout_url || !/^https:\/\//.test(s.checkout_url)) {
    throw new ErreurSaspay(502, "reponse_incomplete");
  }
  return s;
}

export type StatutSession = {
  id: string;
  status: string;
  transaction_id: string | null;
  transaction_status: string | null;
  transaction_reference: string | null;
};

/** Statut revérifié auprès de l'opérateur à chaque appel. null si la session n'existe pas. */
export async function statutSession(id: string): Promise<StatutSession | null> {
  try {
    return await appel<StatutSession>(`/checkout-sessions/${encodeURIComponent(id)}/status/`);
  } catch (e) {
    if (e instanceof ErreurSaspay && e.statut === 404) return null;
    throw e;
  }
}

export function messageErreurSaspay(e: unknown): string {
  if (e instanceof ErreurSaspay) {
    if (e.statut === 401) return "Le paiement n'est pas encore configuré (clé SaSPay refusée). Écris-nous.";
    if (e.statut === 403) return "Le compte de paiement n'est pas encore activé. Écris-nous.";
    if (e.statut === 429) return "Trop de tentatives. Réessaie dans une minute.";
  }
  return "Le service de paiement ne répond pas. Réessaie dans un instant.";
}
