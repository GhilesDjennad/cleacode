"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export async function resoudreEmailClient(numeroClient: string) {
  const supabaseAdmin = createAdminClient();

  const { data, error } = await supabaseAdmin
    .from("clients")
    .select("email")
    .eq("numero_client", numeroClient.trim())
    .eq("actif", true)
    .maybeSingle();

  if (error || !data) {
    return { success: false as const };
  }

  return { success: true as const, email: data.email };
}
