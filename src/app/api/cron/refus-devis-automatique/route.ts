import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const DELAI_JOURS = 15;

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Non autorisé.", { status: 401 });
  }

  const supabaseAdmin = createAdminClient();
  const seuil = new Date();
  seuil.setDate(seuil.getDate() - DELAI_JOURS);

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
