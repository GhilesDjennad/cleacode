"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export async function regrouperEnFacture(commandeIds: string[]) {
  if (commandeIds.length === 0) {
    return { success: false, message: "Aucune commande sélectionnée." };
  }

  const supabaseAdmin = createAdminClient();

  const { data: commandes, error: erreurFetch } = await supabaseAdmin
    .from("commandes_ford")
    .select("id, client_id, total, statut")
    .in("id", commandeIds);

  if (erreurFetch || !commandes || commandes.length === 0) {
    return { success: false, message: "Commandes introuvables." };
  }

  const clientIds = new Set(commandes.map((c) => c.client_id));
  if (clientIds.size > 1) {
    return {
      success: false,
      message: "Toutes les commandes doivent appartenir au même client.",
    };
  }

  if (commandes.some((c) => c.statut !== "en_attente")) {
    return {
      success: false,
      message: "Certaines commandes sont déjà facturées.",
    };
  }

  const clientId = commandes[0].client_id;
  const montantTotal = commandes.reduce((somme, c) => somme + c.total, 0);
  const periode = new Date().toISOString().slice(0, 7); // "2026-08"

  const { data: facture, error: erreurFacture } = await supabaseAdmin
    .from("factures_ford")
    .insert({
      client_id: clientId,
      periode,
      montant_total: montantTotal,
    })
    .select("id")
    .single();

  if (erreurFacture || !facture) {
    console.error("Erreur création facture:", erreurFacture);
    return { success: false, message: "Impossible de créer la facture." };
  }

  const { error: erreurUpdate } = await supabaseAdmin
    .from("commandes_ford")
    .update({ statut: "facturee", facture_id: facture.id })
    .in(
      "id",
      commandes.map((c) => c.id),
    );

  if (erreurUpdate) {
    console.error("Erreur mise à jour commandes:", erreurUpdate);
    return {
      success: false,
      message: "La facture a été créée mais la mise à jour a échoué.",
    };
  }

  return { success: true, montantTotal };
}
