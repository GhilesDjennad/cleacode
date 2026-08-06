import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { headers } from "next/headers";
import type Stripe from "stripe";
import { envoyerEmailConfirmation } from "@/lib/email/confirmationCommande";
import type { LigneCommande } from "@/lib/types/commande";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return new Response("Signature manquante.", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    console.error("Signature webhook invalide:", err);
    return new Response("Signature invalide.", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const supabaseAdmin = createAdminClient();
    const commandeId = session.metadata?.commande_id;

    if (commandeId) {
      const supabaseAdmin = createAdminClient();
      const { data: commande, error } = await supabaseAdmin
        .from("commandes")
        .update({
          statut: "payee",
          stripe_session_id: session.id,
          stripe_payment_intent_id: session.payment_intent as string,
        })
        .eq("id", commandeId)
        .select()
        .single();

      if (error) {
        console.error("Erreur mise à jour commande:", error);
      } else if (commande) {
        try {
          await envoyerEmailConfirmation({
            date: new Date(commande.created_at).toLocaleDateString("fr-FR"),
            nom: commande.nom,
            prenom: commande.prenom,
            email: commande.email,
            lignes: commande.lignes,
            total: commande.total,
          });
        } catch (err) {
          console.error("Erreur envoi email de confirmation:", err);
        }
      }
    }

    const demandeDevisId = session.metadata?.demande_devis_id;

    if (demandeDevisId) {
      const { error } = await supabaseAdmin
        .from("demandes_devis")
        .update({
          statut: "payee",
          stripe_payment_intent_id: session.payment_intent as string,
        })
        .eq("id", demandeDevisId)
        .eq("statut", "devis_envoye");

      if (error) {
        console.error("Erreur mise à jour demande devis payée:", error);
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const commandeId = session.metadata?.commande_id;

    if (commandeId) {
      const supabaseAdmin = createAdminClient();

      const { data: commande } = await supabaseAdmin
        .from("commandes")
        .select("id, lignes")
        .eq("id", commandeId)
        .eq("statut", "en_attente")
        .single();

      if (commande) {
        const cheminsASupprimer: string[] = [];
        for (const ligne of commande.lignes as LigneCommande[]) {
          if (ligne.type === "cle" && ligne.justificatifs) {
            if (ligne.justificatifs.fichierCartePath) {
              cheminsASupprimer.push(ligne.justificatifs.fichierCartePath);
            }
            if (ligne.justificatifs.fichiersPaths) {
              cheminsASupprimer.push(
                ...Object.values(ligne.justificatifs.fichiersPaths),
              );
            }
          }
        }

        if (cheminsASupprimer.length > 0) {
          const { error: erreurFichiers } = await supabaseAdmin.storage
            .from("justificatifs-temporaires")
            .remove(cheminsASupprimer);

          if (erreurFichiers) {
            console.error(
              "Erreur suppression justificatifs orphelins:",
              erreurFichiers,
            );
          }
        }

        const { error } = await supabaseAdmin
          .from("commandes")
          .delete()
          .eq("id", commandeId)
          .eq("statut", "en_attente");

        if (error) {
          console.error("Erreur suppression commande expirée:", error);
        }
      }
    }
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
