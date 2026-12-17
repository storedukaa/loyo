import { creerClientAnonyme } from "@/lib/supabase/anonyme";
import { saspayActif, statutSession } from "@/lib/saspay";

/**
 * Webhook SaSPay (événements transaction.success, webhook.test…).
 * 1. La base vérifie la signature HMAC (secret dans Supabase Vault) : sans elle, rien ne passe.
 * 2. Pour un paiement réussi, on retrouve la session Loyo correspondante en demandant à SaSPay
 *    le statut de chaque session en attente (transaction_id identique, statut PAID / SUCCESS).
 * 3. La base enregistre le paiement et prolonge l'abonnement (idempotent).
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function reponse(statut: number, resultat: string) {
  return Response.json({ resultat }, { status: statut });
}

export async function POST(requete: Request) {
  const corps = await requete.text();
  const horodatage = requete.headers.get("x-webhook-timestamp") ?? "";
  const signature = requete.headers.get("x-webhook-signature") ?? "";
  if (!corps || corps.length > 65536 || !horodatage || !signature) return reponse(400, "requete_invalide");

  let evenement: { event?: string; data?: { id?: string; status?: string } };
  try {
    evenement = JSON.parse(corps);
  } catch {
    return reponse(400, "json_invalide");
  }

  const supabase = creerClientAnonyme();
  const signe = { p_corps: corps, p_horodatage: horodatage, p_signature: signature };

  // Tout autre événement qu'un paiement réussi : signature vérifiée, puis accusé de réception.
  if (evenement.event !== "transaction.success" || evenement.data?.status !== "SUCCESS") {
    const { data, error } = await supabase.rpc("saspay_traiter", signe);
    if (error) return refus(error.message);
    return reponse(200, data ?? "ignore");
  }

  const transactionId = String(evenement.data?.id ?? "");
  if (!transactionId) return reponse(400, "transaction_absente");

  const { data: enAttente, error: errAttente } = await supabase.rpc("saspay_sessions_en_attente", signe);
  if (errAttente) return refus(errAttente.message);

  if (!saspayActif()) {
    console.error("[saspay] SASPAY_SECRET_KEY absente : paiement reçu mais non rattaché", transactionId);
    return reponse(503, "non_configure");
  }

  let session: string | null = null;
  try {
    for (const id of (enAttente ?? []).filter((x): x is string => typeof x === "string" && UUID.test(x))) {
      const s = await statutSession(id);
      if (s?.transaction_id === transactionId && s.status === "PAID" && s.transaction_status === "SUCCESS") {
        session = id;
        break;
      }
    }
  } catch (e) {
    // SaSPay injoignable : on répond en erreur pour qu'il renvoie l'événement plus tard.
    console.error("[saspay] statut de session indisponible", e);
    return reponse(502, "saspay_injoignable");
  }

  if (!session) {
    // Paiement qui ne vient pas d'une session Loyo (autre produit, lien de paiement…).
    console.warn("[saspay] transaction sans session Loyo", transactionId);
    return reponse(200, "non_rattache");
  }

  const { data, error } = await supabase.rpc("saspay_traiter", { ...signe, p_session: session });
  if (error) return refus(error.message);
  if (data === "montant_different") console.error("[saspay] montant ou devise inattendus", transactionId);
  return reponse(200, data ?? "ignore");
}

function refus(message: string) {
  if (message.includes("signature_invalide") || message.includes("horodatage_perime")) {
    return reponse(401, "signature_refusee");
  }
  if (message.includes("secret_absent")) {
    console.error("[saspay] secret « saspay_webhook_secret » absent de Supabase Vault");
    return reponse(503, "non_configure");
  }
  console.error("[saspay] erreur base", message);
  return reponse(500, "erreur");
}
