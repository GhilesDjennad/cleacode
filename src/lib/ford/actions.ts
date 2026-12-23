"use server";

import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SESSION_EXPIREE } from "@/lib/admin/messages";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { verifierAccesPro } from "@/lib/acces-pro/verifierAcces";
import { alerterCommandeFord } from "@/lib/email/alertesBoutique";
import { envoyerEmailCommandeFord } from "@/lib/email/commandeFord";
import { estMoisValide } from "@/lib/validation";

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
    return { success: false, message: SESSION_EXPIREE };
  }

  if (!estMoisValide(mois)) {
    return { success: false, message: "Mois invalide." };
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

    // On ne prend que les commandes encore « en_attente » : si un autre appel
    // en a déjà facturé certaines, la base les ignore et on le détecte plus bas.
    const { data: misesAJour, error: erreurUpdate } = await supabaseAdmin
      .from("commandes_ford")
      .update({ statut: "facturee", facture_id: facture.id })
      .eq("statut", "en_attente")
      .in(
        "id",
        cmds.map((c) => c.id),
      )
      .select("id");

    if (erreurUpdate || !misesAJour || misesAJour.length !== cmds.length) {
      console.error(
        "Erreur ou conflit de facturation pour client",
        clientId,
        erreurUpdate,
      );

      // Annulation : on libère les commandes rattachées à cette facture,
      // puis on supprime la facture. L'admin pourra relancer la génération.
      const { error: erreurLiberation } = await supabaseAdmin
        .from("commandes_ford")
        .update({ statut: "en_attente", facture_id: null })
        .eq("facture_id", facture.id);

      if (erreurLiberation) {
        console.error(
          "ALERTE : commandes non libérées pour la facture",
          facture.id,
          erreurLiberation,
        );
      } else {
        const { error: erreurSuppression } = await supabaseAdmin
          .from("factures_ford")
          .delete()
          .eq("id", facture.id);

        if (erreurSuppression) {
          console.error(
            "ALERTE : facture non supprimée",
            facture.id,
            erreurSuppression,
          );
        }
      }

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

type ResultatCommandeFord =
  | { success: true; total: number }
  | {
      success: false;
      message: string;
      // Seulement si la commande ne correspond plus au catalogue : le prix
      // actuel de chaque clé encore disponible, par identifiant
      prixActuels?: Record<string, number>;
    };

export async function creerCommandeFord(
  lignes: LigneDemandee[],
  totalAffiche: number,
): Promise<ResultatCommandeFord> {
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

  if (error || !cles) {
    console.error("Erreur lecture des clés Ford:", error);
    return {
      success: false as const,
      message: "Erreur lors de l'envoi de la commande.",
    };
  }

  const prixActuels = Object.fromEntries(
    cles.map((c) => [c.id, Number(c.prix)]),
  );

  if (cles.length !== quantites.size) {
    return {
      success: false as const,
      message: "Une clé de votre panier n'est plus disponible.",
      prixActuels,
    };
  }

  // 4. Construire les lignes et le total (calcul en centimes, sans erreur d'arrondi)
  const clesParId = new Map(cles.map((c) => [c.id, c]));
  let totalCentimes = 0;
  const lignesDb: {
    cleFordId: string;
    referenceCleacode: string;
    referencesFord: string[];
    prix: number;
    quantite: number;
  }[] = [];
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

  // Le client doit avoir confirmé ce total : un prix a pu changer depuis
  // l'ajout à la commande
  if (
    typeof totalAffiche !== "number" ||
    Math.round(totalAffiche * 100) !== totalCentimes
  ) {
    return {
      success: false as const,
      message: "Les prix ont changé.",
      prixActuels,
    };
  }

  // 5. Enregistrer : le client_id vient de la session, jamais du navigateur
  const { data: commande, error: erreurInsert } = await supabaseAdmin
    .from("commandes_ford")
    .insert({
      client_id: acces.client.id,
      lignes: lignesDb,
      total,
      statut: "en_attente",
    })
    .select("id, created_at")
    .single();

  if (erreurInsert) {
    console.error("Erreur création commande Ford:", erreurInsert);
    return {
      success: false as const,
      message: "Erreur lors de l'envoi de la commande.",
    };
  }

  // Après la réponse : le client n'attend pas l'envoi de l'e-mail
  after(() =>
    alerterCommandeFord({
      id: commande.id,
      client: acces.client,
      lignes: lignesDb,
      total,
    }),
  );
  const { email } = acces.client;
  if (email) {
    after(() =>
      envoyerEmailCommandeFord({
        email,
        date: commande.created_at,
        lignes: lignesDb,
        total,
      }),
    );
  }

  return { success: true as const, total };
}
