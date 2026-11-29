"use server";

import { revalidatePath } from "next/cache";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { normaliserMessage, problemeAnnonce } from "@/lib/annonce/regles";
import { createClient } from "@/lib/supabase/server";
import type { AnnonceSite } from "@/lib/types/annonce";

export type ResultatAnnonce =
  | { ok: true; annonce: AnnonceSite }
  | { ok: false; erreur: string };

// Publie, met à jour ou retire l'annonce. Tout ce qui vient du navigateur
// est revérifié ici : le compte, puis le message.
export async function enregistrerAnnonce(saisie: {
  actif: boolean;
  message: string;
}): Promise<ResultatAnnonce> {
  if (!(await verifierAdmin())) {
    return {
      ok: false,
      erreur: "Votre session a expiré. Reconnectez-vous, puis réessayez.",
    };
  }

  const actif = saisie.actif === true;
  const message = normaliserMessage(String(saisie.message ?? ""));
  const probleme = problemeAnnonce(message, actif);
  if (probleme) return { ok: false, erreur: probleme };

  const supabase = await createClient();
  // .select().single() : si aucune ligne n'est modifiée (droits refusés),
  // c'est une erreur, et non une fausse réussite
  const { data, error } = await supabase
    .from("annonce_site")
    .update({ actif, message })
    .eq("id", 1)
    .select("actif, message")
    .single();

  if (error || !data) {
    console.error("enregistrerAnnonce :", error?.message);
    return {
      ok: false,
      erreur:
        "L'annonce n'a pas pu être enregistrée. Réessayez dans un instant.",
    };
  }

  // Le bandeau est dans le layout du site : toutes les pages le reprennent
  revalidatePath("/", "layout");
  return { ok: true, annonce: { actif: data.actif, message: data.message } };
}
