"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

// Ce qui attend l'admin, en pastille dans la barre latérale. Mêmes règles que
// le bloc « À traiter » de l'accueil.
// null : le chiffre n'a pas pu être lu, sa pastille n'est pas affichée.
export type CompteursMenu = {
  // Commandes de clés brevetées payées, à préparer
  commandes: number | null;
  // Demandes de devis nouvelles (devis à envoyer) ou payées (clé à préparer)
  devis: number | null;
};

// Appelée par le layout, puis par la barre après chaque changement de page.
// Comme toute server action, elle peut être appelée depuis le navigateur :
// d'où la vérification du rôle, même si le layout l'a déjà faite.
export async function lireCompteurs(): Promise<CompteursMenu | null> {
  if (!(await verifierAdmin())) return null;

  const admin = createAdminClient();
  const [commandes, devis] = await Promise.all([
    compter(
      admin
        .from("commandes")
        .select("id", { count: "exact", head: true })
        .eq("statut", "payee"),
      "commandes à préparer",
    ),
    compter(
      admin
        .from("demandes_devis")
        .select("id", { count: "exact", head: true })
        .in("statut", ["nouvelle", "payee"]),
      "devis à traiter",
    ),
  ]);
  return { commandes, devis };
}

type ReponseNombre = { count: number | null; error: PostgrestError | null };

// Un chiffre manquant ne doit pas empêcher d'ouvrir l'administration : l'erreur
// est notée dans les journaux et la pastille disparaît.
async function compter(requete: PromiseLike<ReponseNombre>, contexte: string) {
  const { count, error } = await requete;
  if (error) {
    console.error(`Barre latérale admin – ${contexte} :`, error.message);
    return null;
  }
  return count;
}
