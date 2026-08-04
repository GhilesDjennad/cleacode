import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { headers } from "next/headers";
import type Stripe from "stripe";
import { envoyerEmailConfirmation } from "@/lib/email/confirmationCommande";
import { renderToBuffer } from "@react-pdf/renderer";
import { FacturePDF } from "@/lib/pdf/FacturePDF";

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
    const commandeId = session.metadata?.commande_id;

    if (commandeId) {
      const supabaseAdmin = createAdminClient();
      const { data: commande, error } = await supabaseAdmin
        .from("commandes")
        .update({
          statut: "payee",
          stripe_session_id: session.id,
        })
        .eq("id", commandeId)
        .select()
        .single();

      if (error) {
        console.error("Erreur mise à jour commande:", error);
      } else if (commande) {
        try {
          const pdfBuffer = await renderToBuffer(
            <FacturePDF
              numeroCommande={commande.id}
              date={new Date(commande.created_at).toLocaleDateString("fr-FR")}
              nom={commande.nom}
              prenom={commande.prenom}
              lignes={commande.lignes}
              total={commande.total}
            />,
          );

          const cheminFacture = `commande-${commande.id}.pdf`;
          const { error: erreurUpload } = await supabaseAdmin.storage
            .from("factures")
            .upload(cheminFacture, pdfBuffer, {
              contentType: "application/pdf",
              upsert: true,
            });

          if (erreurUpload) {
            console.error("Erreur upload facture:", erreurUpload);
          } else {
            await supabaseAdmin
              .from("commandes")
              .update({ facture_path: cheminFacture })
              .eq("id", commande.id);
          }

          await envoyerEmailConfirmation({
            numeroCommande: commande.id,
            date: new Date(commande.created_at).toLocaleDateString("fr-FR"),
            nom: commande.nom,
            prenom: commande.prenom,
            email: commande.email,
            lignes: commande.lignes,
            total: commande.total,
            facturePdf: pdfBuffer,
          });
        } catch (err) {
          console.error("Erreur génération/envoi facture:", err);
        }
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const commandeId = session.metadata?.commande_id;

    if (commandeId) {
      const supabaseAdmin = createAdminClient();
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

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
