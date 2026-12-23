import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { headers } from "next/headers";
import type Stripe from "stripe";
import {
  alerterCommandePayee,
  alerterDevisPaye,
  alerterPaiementAVerifier,
} from "@/lib/email/alertesBoutique";
import { envoyerEmailConfirmation } from "@/lib/email/commande";
import { envoyerEmailDevisPaye } from "@/lib/email/devis";
import { numeroCourt } from "@/lib/numeroCourt";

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

  const supabaseAdmin = createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    // On ne marque "payé" que si Stripe confirme que l'argent est bien là
    if (session.payment_status === "paid") {
      const commandeId = session.metadata?.commande_id;

      if (commandeId) {
        // Idempotent : seule une commande encore "en_attente" passe à "payee".
        // Si Stripe renvoie le même événement, rien ne correspond : pas de
        // seconde mise à jour, pas de second email.
        const { data: commande, error } = await supabaseAdmin
          .from("commandes")
          .update({
            statut: "payee",
            stripe_session_id: session.id,
            stripe_payment_intent_id: session.payment_intent as string,
          })
          .eq("id", commandeId)
          .eq("statut", "en_attente")
          .select()
          .maybeSingle();

        if (error) {
          console.error("Erreur mise à jour commande:", error);
          // 500 = Stripe réessaiera plus tard
          return new Response("Erreur serveur.", { status: 500 });
        }

        if (commande) {
          // Garde-fou : ce qui a été payé doit égaler le total enregistré
          const attendu = Math.round(Number(commande.total) * 100);
          if (session.amount_total !== attendu) {
            console.error(
              "ALERTE: montant payé différent du total de la commande",
              {
                commandeId,
                payeCentimes: session.amount_total,
                attenduCentimes: attendu,
              },
            );
            await alerterPaiementAVerifier(
              `Le montant payé pour la commande n° ${numeroCourt(commandeId)} n'est pas celui de la commande.`,
              session,
            );
          }

          try {
            await envoyerEmailConfirmation(commande);
          } catch (err) {
            console.error("Erreur envoi email de confirmation:", err);
          }
          await alerterCommandePayee(commande);
        }
      }

      const demandeDevisId = session.metadata?.demande_devis_id;

      if (demandeDevisId) {
        const { data: misesAJour, error } = await supabaseAdmin
          .from("demandes_devis")
          .update({
            statut: "payee",
            stripe_payment_intent_id: session.payment_intent as string,
          })
          .eq("id", demandeDevisId)
          .eq("statut", "devis_envoye")
          .select();

        if (error) {
          console.error("Erreur mise à jour demande devis payée:", error);
          return new Response("Erreur serveur.", { status: 500 });
        }

        // Aucune ligne modifiée : soit Stripe rejoue un événement déjà traité
        // (normal), soit l'argent est arrivé pour une demande qui n'est plus
        // « devis_envoye » (refusée par le cron, ou déjà payée par une autre
        // session) : dans ce cas il faut agir à la main.
        if (!misesAJour || misesAJour.length === 0) {
          const { data: demande, error: erreurRelecture } = await supabaseAdmin
            .from("demandes_devis")
            .select("statut, stripe_payment_intent_id")
            .eq("id", demandeDevisId)
            .maybeSingle();

          if (erreurRelecture) {
            console.error("Erreur relecture demande devis:", erreurRelecture);
            return new Response("Erreur serveur.", { status: 500 });
          }

          // Même paiement déjà enregistré : la demande a pu avancer depuis
          const dejaTraite =
            demande?.stripe_payment_intent_id === session.payment_intent;

          if (!dejaTraite) {
            // Pas de 500 : Stripe réessaierait pour rien, rien ne se corrigera tout seul
            console.error(
              "ALERTE: paiement de devis reçu mais demande non mise à jour",
              {
                demandeDevisId,
                statutActuel: demande?.statut ?? "introuvable",
                paymentIntent: session.payment_intent,
              },
            );
            await alerterPaiementAVerifier(
              `Un client a payé le devis de la demande n° ${numeroCourt(demandeDevisId)}, mais elle n'attendait plus de paiement (devis refusé, délai dépassé ou déjà payé).`,
              session,
            );
          }
        } else {
          const demande = misesAJour[0];
          try {
            await envoyerEmailDevisPaye(demande);
          } catch (err) {
            console.error("Erreur envoi email de devis payé:", err);
          }
          await alerterDevisPaye(demande);
        }
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const commandeId = session.metadata?.commande_id;

    if (commandeId) {
      // Les justificatifs ne sont pas supprimés ici : le même panier, relancé,
      // les utilise peut-être dans une autre commande, ou y servira plus tard.
      // Le cron de nettoyage retire ceux qu'aucune commande n'utilise.
      const { error } = await supabaseAdmin
        .from("commandes")
        .delete()
        .eq("id", commandeId)
        .eq("statut", "en_attente");

      if (error) {
        console.error("Erreur suppression commande expirée:", error);
        return new Response("Erreur serveur.", { status: 500 });
      }
    }
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
