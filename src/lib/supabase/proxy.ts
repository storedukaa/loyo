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

  // /admin : pas connecté → connexion. Connecté mais pas admin → 404 (vérifié par le layout /admin).
  if (!connecte && (chemin.startsWith("/tableau-de-bord") || chemin === "/admin" || chemin.startsWith("/admin/"))) {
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

  // Activité : au plus une écriture toutes les 5 minutes (un cookie sert de minuteur).
  if (connecte && !requete.cookies.has(COOKIE_ACTIVITE)) {
    await supabase.rpc("marquer_activite");
    reponse.cookies.set(COOKIE_ACTIVITE, "1", {
      maxAge: 300,
      httpOnly: true,
      sameSite: "lax",
      secure: requete.nextUrl.protocol === "https:",
      path: "/",
    });
  }

  return reponse;
}

const COOKIE_ACTIVITE = "loyo_activite";
