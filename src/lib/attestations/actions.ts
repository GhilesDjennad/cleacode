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

// Retire une attestation supprimée des clés qui la demandaient
async function retirerDesCles(attestationId: string) {
  const supabaseAdmin = createAdminClient();
  const { data: cles, error } = await supabaseAdmin
    .from("cles_brevetees")
    .select("reference, attestations")
    .contains("attestations", [attestationId]);
  if (error) throw error;

  // Les clés à qui il reste la même liste sont modifiées en une seule requête
  const referencesParListe = new Map<string, string[]>();
  for (const cle of cles) {
    const restantes = JSON.stringify(
      cle.attestations.filter((id: string) => id !== attestationId),
    );
    const references = referencesParListe.get(restantes) ?? [];
    referencesParListe.set(restantes, [...references, cle.reference]);
  }

  for (const [restantes, references] of referencesParListe) {
    const { error } = await supabaseAdmin
      .from("cles_brevetees")
      .update({ attestations: JSON.parse(restantes) })
      .in("reference", references);
    if (error) throw error;
  }
}

export async function supprimerAttestation(id: string, cheminFichier: string) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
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

  // Les clés après l'attestation : si la suppression échoue, elles gardent
  // leurs liens. Un lien qui resterait ici n'est affiché nulle part.
  try {
    await retirerDesCles(id);
  } catch (erreur) {
    console.error(
      "Attestation supprimée, mais encore liée à des clés:",
      erreur,
    );
  }

  await supabaseAdmin.storage.from(BUCKET).remove([cheminFichier]);

  return { success: true };
}
