"use server";

import {
  lireLignes,
  type CommandeFacturee,
} from "@/lib/admin/affichageFacturesFord";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

export type LectureCommandes =
  | { ok: true; commandes: CommandeFacturee[] }
  | { ok: false; erreur: string };

// Les commandes regroupées sur une facture, lues à l'ouverture de son
// panneau. Comme toute server action, elle peut être appelée depuis le
// navigateur : d'où la vérification du rôle.
export async function lireCommandesFacture(
  factureId: string,
): Promise<LectureCommandes> {
  if (!(await verifierAdmin())) {
    return {
      ok: false,
      erreur:
        "Votre session a expiré. Reconnectez-vous pour voir cette facture.",
    };
  }
  if (typeof factureId !== "string" || !factureId) {
    return { ok: false, erreur: "Cette facture est introuvable." };
  }

  const { data, error } = await createAdminClient()
    .from("commandes_ford")
    .select("id, total, lignes, created_at")
    .eq("facture_id", factureId)
    .order("created_at")
    .order("id");
  if (error) {
    console.error("Factures FORD – commandes d'une facture :", error.message);
    return {
      ok: false,
      erreur:
        "Les commandes de cette facture n'ont pas pu être lues. Réessayez dans un instant.",
    };
  }

  return {
    ok: true,
    commandes: (data ?? []).map((row) => ({
      id: String(row.id),
      date: row.created_at,
      total: Number(row.total),
      lignes: lireLignes(row.lignes),
    })),
  };
}
