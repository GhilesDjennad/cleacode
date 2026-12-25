"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { SESSION_EXPIREE } from "@/lib/admin/messages";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { detecterTypeFichier } from "@/lib/fichiers/detecterType";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "@/lib/fichiers/limites";

const BUCKET = "attestations";

export async function uploaderAttestation(fichier: File) {
  // L'accès d'abord : un visiteur anonyme est refusé avant qu'on regarde son fichier.
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  // Le contenu, et non le type annoncé : un texte renommé en .pdf est refusé
  const type =
    fichier instanceof File ? await detecterTypeFichier(fichier) : null;
  if (type?.extension !== "pdf") {
    return { success: false, message: "Seuls les fichiers PDF sont acceptés." };
  }
  if (fichier.size > TAILLE_MAX_OCTETS) {
    return {
      success: false,
      message: `Le fichier dépasse ${TAILLE_MAX_MO} Mo.`,
    };
  }

  const supabaseAdmin = createAdminClient();
  const chemin = `${crypto.randomUUID()}.pdf`;

  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(chemin, fichier, { contentType: "application/pdf" });

  if (error) {
    console.error("Erreur upload attestation:", error);
    return { success: false, message: "Erreur lors de l'envoi du fichier." };
  }

  return { success: true, chemin };
}

export async function listerAttestations() {
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin
    .from("attestations")
    .select("*")
    .order("nom", { ascending: true });

  if (error || !data) {
    return { success: false as const };
  }

  return {
    success: true as const,
    attestations: data.map((a) => ({
      id: a.id,
      nom: a.nom,
      cheminFichier: a.chemin_fichier,
      createdAt: a.created_at,
    })),
  };
}

export async function creerAttestation(nom: string, cheminFichier: string) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  const supabaseAdmin = createAdminClient();
  const { error } = await supabaseAdmin.from("attestations").insert({
    nom,
    chemin_fichier: cheminFichier,
  });

  if (error) {
    console.error("Erreur création attestation:", error);
    return { success: false, message: "Erreur lors de la création." };
  }

  return { success: true };
}

export async function modifierAttestation(
  id: string,
  nom: string,
  nouveauCheminFichier?: string,
  ancienCheminFichier?: string,
) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  const supabaseAdmin = createAdminClient();

  const donnees: { nom: string; chemin_fichier?: string } = { nom };
  if (nouveauCheminFichier) {
    donnees.chemin_fichier = nouveauCheminFichier;
  }

  const { error } = await supabaseAdmin
    .from("attestations")
    .update(donnees)
    .eq("id", id);

  if (error) {
    console.error("Erreur modification attestation:", error);
    return { success: false, message: "Erreur lors de la modification." };
  }

  // Si un nouveau fichier remplace l'ancien, on supprime l'ancien du bucket
  if (nouveauCheminFichier && ancienCheminFichier) {
    await supabaseAdmin.storage.from(BUCKET).remove([ancienCheminFichier]);
  }

  return { success: true };
}

// Combien de clés du catalogue utilisent cette attestation ?
// En cas d'erreur on lève une exception au lieu de répondre « 0 » : un incident
// ne doit jamais passer pour « attestation inutilisée » et autoriser la suppression.
async function compterClesUtilisantAttestation(
  attestationId: string,
): Promise<number> {
  const supabaseAdmin = createAdminClient();

  const { count, error } = await supabaseAdmin
    .from("cles_brevetees")
    .select("reference", { count: "exact", head: true })
    .contains("attestations", [attestationId]);

  if (error || count === null) {
    console.error("Erreur vérification utilisation attestation:", error);
    throw new Error("Impossible de vérifier l'utilisation de l'attestation.");
  }

  return count;
}

export async function supprimerAttestation(id: string, cheminFichier: string) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }

  // On refuse de supprimer une attestation encore rattachée à des clés
  let nbCles: number;
  try {
    nbCles = await compterClesUtilisantAttestation(id);
  } catch {
    return {
      success: false,
      message:
        "Impossible de vérifier si l'attestation est utilisée. Réessayez.",
    };
  }

  if (nbCles > 0) {
    return {
      success: false,
      message: `Suppression impossible : cette attestation est utilisée par ${nbCles} clé${nbCles > 1 ? "s" : ""}. Retirez-la d'abord de ces clés.`,
    };
  }

  const supabaseAdmin = createAdminClient();

  const { error } = await supabaseAdmin
    .from("attestations")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Erreur suppression attestation:", error);
    return { success: false, message: "Erreur lors de la suppression." };
  }

  await supabaseAdmin.storage.from(BUCKET).remove([cheminFichier]);

  return { success: true };
}

export async function verifierUtilisationAttestation(
  attestationId: string,
): Promise<number> {
  if (!(await verifierAdmin())) {
    throw new Error("Accès refusé.");
  }

  return compterClesUtilisantAttestation(attestationId);
}
