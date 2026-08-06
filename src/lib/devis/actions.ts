"use server";

import { createAdminClient } from "@/lib/supabase/admin";

const TYPES_AUTORISES = ["image/jpeg", "image/png"];
const TAILLE_MAX = 10 * 1024 * 1024; // 10 Mo

export async function uploaderPhotoDevis(fichier: File) {
  if (!TYPES_AUTORISES.includes(fichier.type)) {
    return {
      success: false,
      message: "Type de fichier non autorisé (JPEG ou PNG uniquement).",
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
    .from("demandes-devis-photos")
    .upload(chemin, fichier, { contentType: fichier.type });

  if (error) {
    console.error("Erreur upload photo devis:", error);
    return { success: false, message: "Erreur lors de l'envoi de la photo." };
  }

  return { success: true, chemin };
}

type NouvelleDemande = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photoFacePath: string;
  photoCotePath: string;
};

export async function creerDemandeDevis(input: NouvelleDemande) {
  const supabaseAdmin = createAdminClient();

  const { error } = await supabaseAdmin.from("demandes_devis").insert({
    nom: input.nom.trim(),
    prenom: input.prenom.trim(),
    email: input.email.trim(),
    telephone: input.telephone.trim(),
    photo_face_path: input.photoFacePath,
    photo_cote_path: input.photoCotePath,
    statut: "nouvelle",
  });

  if (error) {
    console.error("Erreur création demande devis:", error);
    return { success: false };
  }

  return { success: true };
}
