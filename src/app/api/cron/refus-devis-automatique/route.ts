import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { DELAI_REFUS_AUTOMATIQUE_JOURS } from "@/lib/devis/delais";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("CRON_SECRET non défini : appel refusé.");
    return new Response("Non autorisé.", { status: 401 });
  }
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Non autorisé.", { status: 401 });
  }

  const supabaseAdmin = createAdminClient();
  const seuil = new Date();
  seuil.setDate(seuil.getDate() - DELAI_REFUS_AUTOMATIQUE_JOURS);

  const { data, error } = await supabaseAdmin
    .from("demandes_devis")
    .update({ statut: "refusee" })
    .eq("statut", "devis_envoye")
    .lt("devis_envoye_at", seuil.toISOString())
    .select("id");

  if (error) {
    console.error("Erreur refus automatique devis:", error);
    return NextResponse.json({ error: "Erreur." }, { status: 500 });
  }

  return NextResponse.json({ refusees: data?.length ?? 0 });
}
