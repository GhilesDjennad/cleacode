"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { envoyerEmailCommandePrete } from "@/lib/email/commandePrete";

export async function marquerCommandePrete(commandeId: string) {
  const supabaseAdmin = createAdminClient();

  const { data: commande, error } = await supabaseAdmin
    .from("commandes")
    .update({ statut: "prete" })
    .eq("id", commandeId)
    .eq("statut", "payee")
    .select()
    .single();

  if (error || !commande) {
    return {
      success: false,
      message: "Impossible de mettre à jour la commande.",
    };
  }

  try {
    await envoyerEmailCommandePrete({
      date: new Date(commande.created_at).toLocaleDateString("fr-FR"),
      nom: commande.nom,
      prenom: commande.prenom,
      email: commande.email,
      lignes: commande.lignes,
      total: commande.total,
    });
  } catch (err) {
    console.error("Erreur envoi email commande prête:", err);
    return {
      success: true,
      message:
        "Commande marquée comme prête, mais l'email n'a pas pu être envoyé.",
    };
  }

  return { success: true };
}
