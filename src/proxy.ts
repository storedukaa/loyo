import { NextResponse, type NextRequest } from "next/server";
import { mettreAJourSession } from "@/lib/supabase/proxy";

export async function proxy(requete: NextRequest) {
  const { pathname, searchParams } = requete.nextUrl;

  // Un lien de confirmation d'e-mail peut arriver sur l'accueil (adresse du site
  // par défaut de Supabase) : on le renvoie vers la route qui ouvre la session.
  if (pathname === "/") {
    if (searchParams.has("code") || searchParams.has("token_hash") || searchParams.has("error_description")) {
      const cible = requete.nextUrl.clone();
      cible.pathname = "/auth/confirm";
      return NextResponse.redirect(cible);
    }
    return NextResponse.next();
  }

  return mettreAJourSession(requete);
}

export const config = {
  // /rapport/[jeton] et le reste du site public ne passent pas par le proxy.
  matcher: ["/", "/tableau-de-bord/:path*", "/admin/:path*", "/connexion", "/inscription", "/rejoindre/:path*"],
};
