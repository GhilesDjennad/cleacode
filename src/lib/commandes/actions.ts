"use server";

import { createHash } from "node:crypto";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { stripe } from "@/lib/stripe";
import { envoyerEmailCommandePrete } from "@/lib/email/commande";
import { envoyerEmailRemboursement } from "@/lib/email/remboursement";
import { referenceLigne } from "@/lib/admin/affichageCommandes";
import { SESSION_EXPIREE } from "@/lib/admin/messages";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";

export async function marquerCommandePrete(commandeId: string) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }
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
    await envoyerEmailCommandePrete(commande);
  } catch (err) {
    console.error("Erreur envoi email commande prête:", err);
    return {
      success: true,
      message:
        "Commande marquée comme prête, mais l'e-mail n'est pas parti : prévenez le client par téléphone.",
    };
  }

  return { success: true };
}

export async function rembourserCommande(
  commandeId: string,
  selections: { ligneId: string; quantite: number }[],
) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  // Valider ce qu'on reçoit : le navigateur peut envoyer n'importe quoi
  if (!Array.isArray(selections) || selections.length > 100) {
    return { success: false, message: "Sélection invalide." };
  }

  // Si la même ligne apparaît deux fois, on additionne les quantités : sinon la
  // boucle plus bas la rembourserait deux fois (elle ne regarde que l'historique).
  const quantitesDemandees = new Map<string, number>();
  for (const s of selections) {
    const valide =
      s &&
      typeof s.ligneId === "string" &&
      s.ligneId.length > 0 &&
      s.ligneId.length <= 100 &&
      Number.isInteger(s.quantite) &&
      s.quantite >= 1 &&
      s.quantite <= 999;
    if (!valide) {
      return { success: false, message: "Sélection invalide." };
    }
    quantitesDemandees.set(
      s.ligneId,
      (quantitesDemandees.get(s.ligneId) ?? 0) + s.quantite,
    );
  }
  const selectionsFusionnees = [...quantitesDemandees].map(
    ([ligneId, quantite]) => ({ ligneId, quantite }),
  );

  const supabaseAdmin = createAdminClient();

  const { data: commande, error: erreurCommande } = await supabaseAdmin
    .from("commandes")
    .select("*")
    .eq("id", commandeId)
    .maybeSingle();

  if (erreurCommande) {
    console.error("Erreur lecture commande (remboursement):", erreurCommande);
    return { success: false, message: "Erreur technique, veuillez réessayer." };
  }
  if (!commande) {
    return { success: false, message: "Commande introuvable." };
  }

  if (!commande.stripe_payment_intent_id) {
    return {
      success: false,
      message: "Aucun paiement associé à cette commande.",
    };
  }

  // Quantité déjà remboursée, par ligne, à travers tout l'historique
  const { data: remboursementsExistants, error: erreurLecture } =
    await supabaseAdmin
      .from("remboursements")
      .select("lignes_remboursees")
      .eq("commande_id", commandeId);

  // Fail-closed : sans l'historique, on ne sait pas ce qui a déjà été remboursé
  if (erreurLecture || !remboursementsExistants) {
    console.error("Erreur lecture des remboursements:", erreurLecture);
    return {
      success: false,
      message: "Impossible de lire l'historique des remboursements.",
    };
  }

  const quantiteDejaRembourseeParLigne: Record<string, number> = {};
  for (const r of remboursementsExistants ?? []) {
    for (const lr of r.lignes_remboursees as {
      ligneId: string;
      quantite: number;
    }[]) {
      quantiteDejaRembourseeParLigne[lr.ligneId] =
        (quantiteDejaRembourseeParLigne[lr.ligneId] ?? 0) + lr.quantite;
    }
  }

  // On ne garde que les sélections valides : quantité positive, ne dépassant pas ce qu'il reste
  const selectionsValides: { ligneId: string; quantite: number }[] = [];
  let montantCentimes = 0;

  for (const selection of selectionsFusionnees) {
    const ligne = commande.lignes.find(
      (l: { id: string }) => l.id === selection.ligneId,
    );
    if (!ligne) continue;

    const dejaRembourse =
      quantiteDejaRembourseeParLigne[selection.ligneId] ?? 0;
    const quantiteRestante = ligne.quantite - dejaRembourse;
    const quantiteAValider = Math.min(selection.quantite, quantiteRestante);

    if (quantiteAValider <= 0) continue;

    // Le supplément éventuel est remboursé UNE fois : avec le dernier
    // exemplaire de la ligne. Ici quantiteRestante > 0, donc la ligne n'était
    // pas encore entièrement remboursée : pas de double remboursement.
    const supplementCentimes =
      dejaRembourse + quantiteAValider >= ligne.quantite
        ? Math.round((ligne.supplement ?? 0) * 100)
        : 0;

    selectionsValides.push({
      ligneId: selection.ligneId,
      quantite: quantiteAValider,
    });
    montantCentimes +=
      Math.round(ligne.prix * 100) * quantiteAValider + supplementCentimes;
  }

  if (selectionsValides.length === 0) {
    return {
      success: false,
      message: "Aucune quantité valide à rembourser.",
    };
  }

  const montant = montantCentimes / 100;

  // Clé d'idempotence : deux appels identiques (double clic) ne créent qu'UN
  // remboursement. Elle change dès qu'une ligne d'historique est ajoutée, donc
  // un 2e remboursement légitime, plus tard, n'est jamais confondu avec le 1er.
  // Les sélections sont résumées en une empreinte pour rester sous 255 caractères.
  const selectionsTriees = [...selectionsValides].sort((a, b) =>
    a.ligneId.localeCompare(b.ligneId),
  );
  const empreinteSelections = createHash("sha256")
    .update(JSON.stringify(selectionsTriees))
    .digest("hex")
    .slice(0, 16);
  const cleIdempotence = `remboursement-commande-${commandeId}-${remboursementsExistants.length}-${montantCentimes}-${empreinteSelections}`;

  // 1. Rembourser via Stripe
  let refund;
  try {
    refund = await stripe.refunds.create(
      {
        payment_intent: commande.stripe_payment_intent_id,
        amount: montantCentimes,
      },
      { idempotencyKey: cleIdempotence },
    );
  } catch (err) {
    console.error("Erreur remboursement Stripe:", err);
    return { success: false, message: "Le remboursement Stripe a échoué." };
  }

  // 2. Enregistrer l'historique
  const { error: erreurHistorique } = await supabaseAdmin
    .from("remboursements")
    .insert({
      commande_id: commandeId,
      montant,
      stripe_refund_id: refund.id,
      lignes_remboursees: selectionsValides,
    });

  // 23505 = doublon : cet identifiant Stripe est déjà enregistré (double clic,
  // ou Stripe qui rejoue le même remboursement). C'est normal, pas une erreur.
  if (erreurHistorique && erreurHistorique.code !== "23505") {
    console.error("Erreur enregistrement remboursement:", erreurHistorique);
  }

  // Un doublon a déjà eu son e-mail
  if (erreurHistorique?.code !== "23505") {
    const articles = selectionsValides.map(({ ligneId, quantite }) => {
      const ligne = commande.lignes.find(
        (l: { id: string }) => l.id === ligneId,
      );
      return `${ligne.libelle} (réf. ${referenceLigne(ligne)}) × ${quantite}`;
    });
    after(() =>
      envoyerEmailRemboursement({
        achat: commande,
        type: "commande",
        montant,
        articles,
      }),
    );
  }

  // 3. Vérifier si TOUTES les quantités de TOUTES les lignes sont désormais remboursées
  const quantiteTotaleCommandee = commande.lignes.reduce(
    (somme: number, l: { quantite: number }) => somme + l.quantite,
    0,
  );
  const quantiteTotaleRembourseeApres = commande.lignes.reduce(
    (somme: number, l: { id: string; quantite: number }) => {
      const dejaAvant = quantiteDejaRembourseeParLigne[l.id] ?? 0;
      const nouvelleFois =
        selectionsValides.find((s) => s.ligneId === l.id)?.quantite ?? 0;
      return somme + Math.min(l.quantite, dejaAvant + nouvelleFois);
    },
    0,
  );

  const remboursementTotal =
    quantiteTotaleRembourseeApres === quantiteTotaleCommandee;

  if (remboursementTotal) {
    await supabaseAdmin
      .from("commandes")
      .update({ statut: "remboursee" })
      .eq("id", commandeId);
  }

  return { success: true, remboursementTotal, montant };
}

export async function genererUrlJustificatif(chemin: string) {
  if (!(await verifierAdmin())) {
    return { success: false as const };
  }
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin.storage
    .from("justificatifs-temporaires")
    .createSignedUrl(chemin, 60);

  if (error || !data) {
    return { success: false as const };
  }

  return { success: true as const, url: data.signedUrl };
}
