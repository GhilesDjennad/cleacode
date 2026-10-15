import { createClient } from "@/lib/supabase/server";
import { estAdmin } from "@/lib/admin/estAdmin";

/** Renvoie true seulement si l'utilisateur connecté a le rôle admin. */
export async function verifierAdmin(): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return estAdmin(data.user?.app_metadata);
}
