import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { creerClientServeur } from "@/lib/supabase/server";
import { lireSuite } from "@/lib/validation";

const TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/** Lien de confirmation d'e-mail : ouvre la session puis envoie vers l'espace agence. */
export async function GET(requete: NextRequest) {
  const { searchParams } = requete.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const suite = lireSuite(searchParams.get("suite"));
  const cible = requete.nextUrl.clone();
  cible.search = "";

  // Lien expiré ou déjà utilisé.
  if (searchParams.get("error_description") || (!code && !tokenHash)) {
    cible.pathname = "/connexion";
    cible.searchParams.set("erreur", "lien");
    return NextResponse.redirect(cible);
  }

  const supabase = await creerClientServeur();
  let ok = false;
  if (tokenHash && type && TYPES.includes(type)) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  } else if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  }

  if (ok) {
    cible.pathname = suite ?? "/tableau-de-bord";
  } else {
    // Lien ouvert sur un autre appareil : l'e-mail est confirmé, il suffit de se connecter.
    cible.pathname = "/connexion";
    cible.searchParams.set("erreur", code ? "confirme" : "lien");
  }
  return NextResponse.redirect(cible);
}
