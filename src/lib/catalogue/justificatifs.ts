"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { estHumainVerifie } from "@/lib/turnstile";
import { detecterTypeFichier } from "@/lib/fichiers/detecterType";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";

export async function uploaderJustificatif(fichier: File) {
  // 1. L'appelant a-t-il passé la vérification anti-robot ?
  if (!(await estHumainVerifie())) {
    return {
      success: false,
      message:
        "Vérification anti-robot requise. Rechargez la page et réessayez.",
    };
  }

  // 2. Ce qui arrive est-il vraiment un fichier, de taille raisonnable ?
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { success: false, message: "Fichier invalide." };
  }

  if (fichier.size > TAILLE_MAX_OCTETS) {
    return {
      success: false,
      message: `Le fichier dépasse la taille maximale de ${TAILLE_MAX_MO} Mo.`,
    };
  }

  // 3. Type réel d'après le CONTENU (pas le nom, pas le type déclaré)
  const type = await detecterTypeFichier(fichier);
  if (!type) {
    return {
      success: false,
      message: "Type de fichier non autorisé (JPEG, PNG ou PDF uniquement).",
    };
  }

  // 4. Nom généré par NOUS : uuid + extension déduite du type détecté
  const supabaseAdmin = createAdminClient();
  const chemin = `${crypto.randomUUID()}.${type.extension}`;

  // On ré-emballe les octets avec le type DÉTECTÉ : un File embarque le type
  // déclaré par le navigateur (d'après l'extension), qui peut être faux.
  const contenu = new Blob([fichier], { type: type.mime });

  const { error } = await supabaseAdmin.storage
    .from("justificatifs-temporaires")
    .upload(chemin, contenu, { contentType: type.mime });

  if (error) {
    console.error("Erreur upload justificatif:", error);
    return { success: false, message: "Erreur lors de l'envoi du fichier." };
  }

  return { success: true, chemin };
}
