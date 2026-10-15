"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";

export async function regrouperEnFacture(commandeIds: string[]) {
  if (!(await verifierAdmin())) {
    return { success: false, message: "Accès refusé." };
  }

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

type ResultatGenerationFactures =
  | {
      success: true;
      count: number;
      mois: string;
      factures: {
        id: string;
        clientId: string;
        periode: string;
        montantTotal: number;
        createdAt: string;
      }[];
    }
  | { success: false; message: string };

export async function genererFacturesDuMois(
  mois: string,
): Promise<ResultatGenerationFactures> {
  if (!(await verifierAdmin())) {
    return { success: false, message: "Accès refusé." };
  }
  const supabaseAdmin = createAdminClient();

  const [anneeStr, moisStr] = mois.split("-");
  const annee = Number(anneeStr);
  const moisNum = Number(moisStr);
  const debut = new Date(annee, moisNum - 1, 1, 0, 0, 0, 0).toISOString();
  const fin = new Date(annee, moisNum, 0, 23, 59, 59, 999).toISOString();

  const { data: commandes, error } = await supabaseAdmin
    .from("commandes_ford")
    .select("id, client_id, total")
    .eq("statut", "en_attente")
    .gte("created_at", debut)
    .lte("created_at", fin);

  if (error) {
    console.error("Erreur récupération commandes du mois:", error);
    return {
      success: false,
      message: "Impossible de récupérer les commandes.",
    };
  }

  if (!commandes || commandes.length === 0) {
    return { success: true, count: 0, mois, factures: [] };
  }

  const groupesParClient = new Map<string, typeof commandes>();
  for (const c of commandes) {
    if (!groupesParClient.has(c.client_id)) {
      groupesParClient.set(c.client_id, []);
    }
    groupesParClient.get(c.client_id)!.push(c);
  }

  const facturesCreees: {
    id: string;
    clientId: string;
    periode: string;
    montantTotal: number;
    createdAt: string;
  }[] = [];

  for (const [clientId, cmds] of groupesParClient) {
    const montantTotal = cmds.reduce((s, c) => s + c.total, 0);

    const { data: facture, error: erreurFacture } = await supabaseAdmin
      .from("factures_ford")
      .insert({
        client_id: clientId,
        periode: mois,
        montant_total: montantTotal,
      })
      .select("id, client_id, periode, montant_total, created_at")
      .single();

    if (erreurFacture || !facture) {
      console.error(
        "Erreur création facture pour client",
        clientId,
        erreurFacture,
      );
      continue;
    }

    const { error: erreurUpdate } = await supabaseAdmin
      .from("commandes_ford")
      .update({ statut: "facturee", facture_id: facture.id })
      .in(
        "id",
        cmds.map((c) => c.id),
      );

    if (erreurUpdate) {
      console.error(
        "Erreur mise à jour commandes pour client",
        clientId,
        erreurUpdate,
      );
      continue;
    }

    facturesCreees.push({
      id: facture.id,
      clientId: facture.client_id,
      periode: facture.periode,
      montantTotal: facture.montant_total,
      createdAt: facture.created_at,
    });
  }

  return {
    success: true,
    count: facturesCreees.length,
    mois,
    factures: facturesCreees,
  };
}

export async function verifierUtilisationCleFord(cleId: string) {
  if (!(await verifierAdmin())) {
    throw new Error("Accès refusé.");
  }
  const supabaseAdmin = createAdminClient();
  const { count } = await supabaseAdmin
    .from("commandes_ford")
    .select("id", { count: "exact", head: true })
    .contains("lignes", [{ cleFordId: cleId }]);
  return count ?? 0;
}
