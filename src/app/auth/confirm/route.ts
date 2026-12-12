import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { creerClientServeur } from "@/lib/supabase/server";

/** Lien de confirmation d'e-mail (token_hash ou code). */
export async function GET(requete: NextRequest) {
  const { searchParams } = requete.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const supabase = await creerClientServeur();

  let ok = false;
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  const cible = requete.nextUrl.clone();
  cible.search = "";
  cible.pathname = ok ? "/tableau-de-bord" : "/connexion";
  if (!ok) cible.searchParams.set("erreur", "lien");
  return NextResponse.redirect(cible);
}
