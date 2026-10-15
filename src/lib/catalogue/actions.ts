"use server";

import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import {
  getLigneId,
  getLigneLibelle,
  getLignePrixUnitaire,
  type CartLine,
} from "@/lib/catalogue/cartLignes";

type Coordonnees = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  rue: string;
  codePostal: string;
  ville: string;
};

import { verifierAdmin } from "@/lib/admin/verifierAdmin";

export async function creerSessionPaiement(
  lignes: CartLine[],
  coordonnees: Coordonnees,
) {
  const total = lignes.reduce(
    (somme, ligne) => somme + getLignePrixUnitaire(ligne) * ligne.quantite,
    0,
  );

  // Format générique stocké en base, peu importe le type de produit
  const lignesDb = lignes.map((ligne) => {
    const base = {
      type: ligne.type,
      id: getLigneId(ligne),
      libelle: getLigneLibelle(ligne),
      prix: getLignePrixUnitaire(ligne),
      quantite: ligne.quantite,
    };

    if (ligne.type === "cle" && ligne.justificatifs) {
      return { ...base, justificatifs: ligne.justificatifs };
    }

    return base;
  });

  // 1. Créer la commande en base, statut "en_attente"
  const supabaseAdmin = createAdminClient();
  const { data: commande, error: erreurCommande } = await supabaseAdmin
    .from("commandes")
    .insert({
      nom: coordonnees.nom,
      prenom: coordonnees.prenom,
      email: coordonnees.email,
      telephone: coordonnees.telephone,
      rue: coordonnees.rue,
      code_postal: coordonnees.codePostal,
      ville: coordonnees.ville,
      lignes: lignesDb,
      total,
      statut: "en_attente",
    })
    .select("id")
    .single();

  if (erreurCommande || !commande) {
    console.error("Erreur insertion commande:", erreurCommande);
    throw new Error("Impossible de créer la commande.");
  }

  // 2. Créer la session Stripe, avec l'id de la commande en metadata
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: coordonnees.email,
    metadata: {
      commande_id: commande.id,
    },
    line_items: lignes.map((ligne) => ({
      price_data: {
        currency: "eur",
        product_data: {
          name: getLigneLibelle(ligne),
        },
        unit_amount: Math.round(getLignePrixUnitaire(ligne) * 100),
      },
      quantity: ligne.quantite,
    })),
    success_url: `${process.env.SITE_URL}/commande/succes?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.SITE_URL}/commande?annule=1`,
  });

  if (!session.url) {
    throw new Error("Impossible de créer la session de paiement.");
  }

  redirect(session.url);
}

export async function verifierUtilisationCleBrevetee(reference: string) {
  if (!(await verifierAdmin())) {
    throw new Error("Accès refusé.");
  }
  const supabaseAdmin = createAdminClient();
  const { count } = await supabaseAdmin
    .from("commandes")
    .select("id", { count: "exact", head: true })
    .contains("lignes", [{ id: reference }]);
  return count ?? 0;
}

const BUCKET_PHOTOS_CLES = "cles-brevetees-photos";

export async function uploaderPhotoCleBrevetee(
  blob: Blob,
  referenceCle: string,
  ancienNomFichier?: string,
) {
  if (!(await verifierAdmin())) {
    return {
      success: false as const,
      message: "Accès refusé.",
    };
  }
  const supabaseAdmin = createAdminClient();

  // Toujours un nom UNIQUE, même en cas de "remplacement" : évite le
  // cache navigateur/CDN qui réafficherait l'ancienne image si l'URL
  // ne changeait pas.
  const nomFichier = `${referenceCle}-${Date.now()}.jpg`;

  const { error } = await supabaseAdmin.storage
    .from(BUCKET_PHOTOS_CLES)
    .upload(nomFichier, blob, {
      contentType: "image/jpeg",
    });

  if (error) {
    console.error("Erreur upload photo clé brevetée:", error);
    return {
      success: false as const,
      message: "Erreur lors de l'envoi de la photo.",
    };
  }

  // Supprime l'ancien fichier une fois le nouveau confirmé, pour ne
  // laisser aucun fichier orphelin dans le bucket
  if (ancienNomFichier) {
    await supabaseAdmin.storage
      .from(BUCKET_PHOTOS_CLES)
      .remove([ancienNomFichier]);
  }

  return { success: true as const, chemin: nomFichier };
}
