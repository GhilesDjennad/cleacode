"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { stripe } from "@/lib/stripe";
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

export async function rembourserCommande(
  commandeId: string,
  ligneIds: string[],
) {
  const supabaseAdmin = createAdminClient();

  const { data: commande, error: erreurCommande } = await supabaseAdmin
    .from("commandes")
    .select("*")
    .eq("id", commandeId)
    .single();

  if (erreurCommande || !commande) {
    return { success: false, message: "Commande introuvable." };
  }

  if (!commande.stripe_payment_intent_id) {
    return {
      success: false,
      message: "Aucun paiement associé à cette commande.",
    };
  }

  // Lignes déjà remboursées précédemment, pour éviter le double-remboursement
  const { data: remboursementsExistants } = await supabaseAdmin
    .from("remboursements")
    .select("lignes_remboursees")
    .eq("commande_id", commandeId);

  const ligneIdsDejaRembourses = new Set(
    (remboursementsExistants ?? []).flatMap((r) => r.lignes_remboursees),
  );

  const ligneIdsAValider = ligneIds.filter(
    (id) => !ligneIdsDejaRembourses.has(id),
  );

  if (ligneIdsAValider.length === 0) {
    return {
      success: false,
      message: "Ces articles ont déjà été remboursés.",
    };
  }

  const lignesConcernees = commande.lignes.filter((ligne: { id: string }) =>
    ligneIdsAValider.includes(ligne.id),
  );

  const montant = lignesConcernees.reduce(
    (somme: number, ligne: { prix: number; quantite: number }) =>
      somme + ligne.prix * ligne.quantite,
    0,
  );

  // 1. Rembourser via Stripe
  let refund;
  try {
    refund = await stripe.refunds.create({
      payment_intent: commande.stripe_payment_intent_id,
      amount: Math.round(montant * 100),
    });
  } catch (err) {
    console.error("Erreur remboursement Stripe:", err);
    return {
      success: false,
      message: "Le remboursement Stripe a échoué.",
    };
  }

  // 2. Enregistrer l'historique
  const { error: erreurHistorique } = await supabaseAdmin
    .from("remboursements")
    .insert({
      commande_id: commandeId,
      montant,
      stripe_refund_id: refund.id,
      lignes_remboursees: ligneIdsAValider,
    });

  if (erreurHistorique) {
    console.error("Erreur enregistrement remboursement:", erreurHistorique);
  }

  // 3. Si toutes les lignes sont maintenant remboursées, passer la commande à "remboursee"
  const totalLigneIds = commande.lignes.map((l: { id: string }) => l.id);
  const toutesLignesRemboursees = totalLigneIds.every(
    (id: string) =>
      ligneIdsDejaRembourses.has(id) || ligneIdsAValider.includes(id),
  );

  if (toutesLignesRemboursees) {
    await supabaseAdmin
      .from("commandes")
      .update({ statut: "remboursee" })
      .eq("id", commandeId);
  }

  return {
    success: true,
    remboursementTotal: toutesLignesRemboursees,
    montant,
  };
}
