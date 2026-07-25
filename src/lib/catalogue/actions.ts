"use server";

import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import type { CartLine } from "@/lib/catalogue/CartContext";

type Coordonnees = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  rue: string;
  codePostal: string;
  ville: string;
};

export async function creerSessionPaiement(
  lignes: CartLine[],
  coordonnees: Coordonnees,
) {
  const total = lignes.reduce(
    (somme, ligne) => somme + ligne.cle.prix * ligne.quantite,
    0,
  );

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
      lignes: lignes.map((ligne) => ({
        reference: ligne.cle.reference,
        marquePrincipale: ligne.cle.marquePrincipale,
        modele: ligne.cle.modele,
        prix: ligne.cle.prix,
        quantite: ligne.quantite,
      })),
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
    // TODO : TEMPORAIRE — à retirer après le test
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    customer_email: coordonnees.email,
    metadata: {
      commande_id: commande.id,
    },
    line_items: lignes.map((ligne) => ({
      price_data: {
        currency: "eur",
        product_data: {
          name: `${ligne.cle.marquePrincipale} ${ligne.cle.modele}`,
        },
        unit_amount: Math.round(ligne.cle.prix * 100),
      },
      quantity: ligne.quantite,
    })),
    success_url: `${process.env.SITE_URL}/cles-brevetees/catalogue/commande/succes?session_id={CHECKOUT_SESSION_ID}`,

    cancel_url: `${process.env.SITE_URL}/cles-brevetees/catalogue/commande?annule=1`,
  });

  if (!session.url) {
    throw new Error("Impossible de créer la session de paiement.");
  }

  redirect(session.url);
}
