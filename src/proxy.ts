import type { NextRequest } from "next/server";
import { mettreAJourSession } from "@/lib/supabase/proxy";

export async function proxy(requete: NextRequest) {
  return mettreAJourSession(requete);
}

export const config = {
  // Seules les routes qui dépendent de la session passent par le proxy.
  // /rapport/[jeton] et le site public restent publics.
  matcher: ["/tableau-de-bord/:path*", "/connexion", "/inscription"],
};
