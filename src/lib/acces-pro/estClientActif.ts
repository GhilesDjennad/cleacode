import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Vrai si la personne connectée est un client pro ACTIF.
// Même règle que useClientConnecte (navigateur), mais exécutée sur le
// serveur : c'est cette version qui décide du prix affiché et facturé.
// cache() : une seule vérification par page, même si on la demande plusieurs fois.
export const estClientActif = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) return false;

  const { data, error } = await supabase
    .from("clients")
    .select("id")
    .eq("auth_user_id", user.id)
    .eq("actif", true)
    .maybeSingle();

  // Erreur de base ≠ "pas client" : on refuse plutôt que de deviner
  if (error) {
    throw new Error("Vérification du compte client impossible.");
  }

  return data !== null;
});
