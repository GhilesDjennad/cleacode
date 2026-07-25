"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export async function genererUrlFacture(
  cheminFacture: string,
  telecharger = false,
) {
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin.storage
    .from("factures")
    .createSignedUrl(cheminFacture, 60, { download: telecharger });

  if (error || !data) {
    throw new Error("Impossible de générer le lien de la facture.");
  }

  return data.signedUrl;
}
