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
          }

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
        const { data: misesAJour, error } = await supabaseAdmin
          .from("demandes_devis")
          .update({
            statut: "payee",
            stripe_payment_intent_id: session.payment_intent as string,
          })
          .eq("id", demandeDevisId)
          .eq("statut", "devis_envoye")
          .select("id");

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

          const dejaTraite =
            demande?.statut === "payee" &&
            demande.stripe_payment_intent_id === session.payment_intent;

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
          }
        }
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const commandeId = session.metadata?.commande_id;

    if (commandeId) {
      const { data: commande, error: erreurLecture } = await supabaseAdmin
        .from("commandes")
        .select("id, lignes")
        .eq("id", commandeId)
        .eq("statut", "en_attente")
        .maybeSingle();

      if (erreurLecture) {
        console.error("Erreur lecture commande expirée:", erreurLecture);
        return new Response("Erreur serveur.", { status: 500 });
      }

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
            // Pas bloquant : le cron de nettoyage rattrapera les orphelins
            console.error(
              "Erreur suppression justificatifs orphelins:",
              erreurFichiers,
            );
          }
        }

        const { error: erreurSuppression } = await supabaseAdmin
          .from("commandes")
          .delete()
          .eq("id", commandeId)
          .eq("statut", "en_attente");

        if (erreurSuppression) {
          console.error(
            "Erreur suppression commande expirée:",
            erreurSuppression,
          );
          return new Response("Erreur serveur.", { status: 500 });
        }
      }
    }
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
