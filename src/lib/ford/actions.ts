"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { verifierAccesPro } from "@/lib/acces-pro/verifierAcces";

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
  const { count, error } = await supabaseAdmin
    .from("commandes_ford")
    .select("id", { count: "exact", head: true })
    .contains("lignes", JSON.stringify([{ cleFordId: cleId }]));

  // Fail-closed : une erreur ne doit jamais se lire comme "0 commande"
  if (error || count === null) {
    console.error(
      "Vérification de l'utilisation de la clé Ford impossible:",
      error,
    );
    throw new Error("Vérification de l'utilisation impossible.");
  }
  return count;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LigneDemandee = { cleFordId: string; quantite: number };

export async function creerCommandeFord(lignes: LigneDemandee[]) {
  // 1. Qui appelle ? Un client Ford connecté et actif, sinon refus
  const acces = await verifierAccesPro("FORD");
  if (!acces.autorise) {
    return { success: false as const, message: "Accès refusé." };
  }

  // 2. Valider ce qu'on reçoit : le navigateur peut envoyer n'importe quoi
  if (!Array.isArray(lignes) || lignes.length === 0 || lignes.length > 100) {
    return { success: false as const, message: "Panier invalide." };
  }

  const quantites = new Map<string, number>();
  for (const l of lignes) {
    const valide =
      l &&
      typeof l.cleFordId === "string" &&
      UUID_REGEX.test(l.cleFordId) &&
      Number.isInteger(l.quantite) &&
      l.quantite >= 1 &&
      l.quantite <= 999;
    if (!valide) {
      return { success: false as const, message: "Panier invalide." };
    }
    // Si la même clé apparaît deux fois, on additionne les quantités
    quantites.set(l.cleFordId, (quantites.get(l.cleFordId) ?? 0) + l.quantite);
  }

  // 3. Relire les prix en base : c'est la seule source de vérité
  const supabaseAdmin = createAdminClient();
  const { data: cles, error } = await supabaseAdmin
    .from("cles_ford")
    .select("id, reference_cleacode, references_ford, prix")
    .in("id", [...quantites.keys()]);

  if (error || !cles || cles.length !== quantites.size) {
    return {
      success: false as const,
      message: "Une clé de votre panier n'est plus disponible.",
    };
  }

  // 4. Construire les lignes et le total (calcul en centimes, sans erreur d'arrondi)
  const clesParId = new Map(cles.map((c) => [c.id, c]));
  let totalCentimes = 0;
  const lignesDb = [];
  for (const [id, quantite] of quantites) {
    const c = clesParId.get(id)!;
    const prix = Number(c.prix);
    totalCentimes += Math.round(prix * 100) * quantite;
    lignesDb.push({
      cleFordId: c.id,
      referenceCleacode: c.reference_cleacode,
      referencesFord: c.references_ford,
      prix,
      quantite,
    });
  }
  const total = totalCentimes / 100;

  // 5. Enregistrer : le client_id vient de la session, jamais du navigateur
  const { error: erreurInsert } = await supabaseAdmin
    .from("commandes_ford")
    .insert({
      client_id: acces.client.id,
      lignes: lignesDb,
      total,
      statut: "en_attente",
    });

  if (erreurInsert) {
    console.error("Erreur création commande Ford:", erreurInsert);
    return {
      success: false as const,
      message: "Erreur lors de l'envoi de la commande.",
    };
  }

  return { success: true as const, total };
}
