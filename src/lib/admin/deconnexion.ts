"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type EtatDeconnexion = { erreur: string } | null;

// Ferme la session de cet appareil seulement (scope « local ») : un téléphone
// ou un autre poste où l'admin est connecté le reste. Sans ce réglage,
// Supabase ferme toutes les sessions du compte (scope « global »).
export async function seDeconnecter(): Promise<EtatDeconnexion> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error("Déconnexion admin :", error.message);
    return {
      erreur: "La déconnexion n'a pas abouti. Réessayez dans un instant.",
    };
  }
  redirect("/admin/login");
}
