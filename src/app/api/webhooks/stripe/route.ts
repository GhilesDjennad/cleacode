import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { headers } from "next/headers";
import type Stripe from "stripe";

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
      const { error } = await supabaseAdmin
        .from("commandes")
        .update({
          statut: "payee",
          stripe_session_id: session.id,
        })
        .eq("id", commandeId);

      if (error) {
        console.error("Erreur mise à jour commande:", error);
      }
    }
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
