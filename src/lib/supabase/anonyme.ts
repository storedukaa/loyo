import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { configSupabase } from "./env";

/** Client sans session (rôle anon, clé publique) : pour le rapport public. */
export function creerClientAnonyme() {
  const { url, cle } = configSupabase();
  return createClient<Database>(url, cle, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
