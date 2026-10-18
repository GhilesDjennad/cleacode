import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { destinationSure } from "@/lib/auth/redirection";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  // Chemin interne uniquement : « //site-pirate.com » commence aussi par « / ».
  const next = destinationSure(searchParams.get("next"));

  if (token_hash && type) {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    if (!error) {
      redirect(next);
    }

    // On transmet un code stable, jamais le texte du message : c'est la page d'erreur
    // qui décide quoi afficher.
    redirect(
      `/auth/error?error=${encodeURIComponent(error.code ?? "inconnue")}`,
    );
  }

  redirect("/auth/error?error=lien_incomplet");
}
