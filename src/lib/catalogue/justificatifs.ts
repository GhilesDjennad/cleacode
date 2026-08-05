"use server";

import { createAdminClient } from "@/lib/supabase/admin";

const TYPES_AUTORISES = ["image/jpeg", "image/png", "application/pdf"];
const TAILLE_MAX = 10 * 1024 * 1024; // 10 Mo

export async function uploaderJustificatif(fichier: File) {
  if (!TYPES_AUTORISES.includes(fichier.type)) {
    return {
      success: false,
      message: "Type de fichier non autorisé (JPEG, PNG ou PDF uniquement).",
    };
  }

  if (fichier.size > TAILLE_MAX) {
    return {
      success: false,
      message: "Le fichier dépasse la taille maximale de 10 Mo.",
    };
  }

  const supabaseAdmin = createAdminClient();
  const extension = fichier.name.split(".").pop();
  const chemin = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabaseAdmin.storage
    .from("justificatifs-temporaires")
    .upload(chemin, fichier, { contentType: fichier.type });

  if (error) {
    console.error("Erreur upload justificatif:", error);
    return { success: false, message: "Erreur lors de l'envoi du fichier." };
  }

  return { success: true, chemin };
}
