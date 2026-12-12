import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { configSupabase } from "./env";

/** Rafraîchit la session et protège l'espace agence. */
export async function mettreAJourSession(requete: NextRequest) {
  let reponse = NextResponse.next({ request: requete });
  const { url, cle } = configSupabase();

  const supabase = createServerClient<Database>(url, cle, {
    cookies: {
      getAll() {
        return requete.cookies.getAll();
      },
      setAll(aEcrire) {
        aEcrire.forEach(({ name, value }) => requete.cookies.set(name, value));
        reponse = NextResponse.next({ request: requete });
        aEcrire.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const connecte = Boolean(data?.claims?.sub);
  const chemin = requete.nextUrl.pathname;

  if (!connecte && chemin.startsWith("/tableau-de-bord")) {
    const cible = requete.nextUrl.clone();
    cible.pathname = "/connexion";
    cible.search = "";
    return NextResponse.redirect(cible);
  }

  if (connecte && (chemin === "/connexion" || chemin === "/inscription")) {
    const cible = requete.nextUrl.clone();
    cible.pathname = "/tableau-de-bord";
    cible.search = "";
    return NextResponse.redirect(cible);
  }

  return reponse;
}
