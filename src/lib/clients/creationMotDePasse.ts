"use server";

import { createClient } from "@/lib/supabase/server";

const LONGUEUR_MINIMALE = 8;
// Au-delà, Supabase refuse le mot de passe
const LONGUEUR_MAXIMALE = 72;

// Premier mot de passe, ou remplacement d'un mot de passe oublié
export type MotifMotDePasse = "invitation" | "oubli";

export type ResultatCreation =
  | { etat: "cree"; numeroClient: string | null; accesFord: boolean }
  | { etat: "lien-invalide" }
  // « compte » : le lien vient de servir et la session de l'invité est ouverte.
  // Le formulaire renvoie cet identifiant à l'essai suivant.
  | { etat: "refuse"; message: string; compte: string }
  | { etat: "echec"; compte: string | null };

// Refus qui portent sur le mot de passe lui-même : affichés sous le champ
function decrireRefus(erreur: { code?: string; message: string }) {
  const longueur = /at least (\d+) characters/i.exec(erreur.message);
  if (longueur) {
    return `Le mot de passe doit contenir au moins ${longueur[1]} caractères.`;
  }
  if (erreur.code === "weak_password") {
    return "Ce mot de passe est trop facile à deviner : choisissez-en un autre.";
  }
  if (erreur.code === "same_password") {
    return "Choisissez un mot de passe différent de l'ancien.";
  }
  return undefined;
}

// Le jeton du lien ne sert qu'ici, à l'envoi du formulaire : ouvrir le
// lien ne l'use pas (certains antivirus de messagerie ouvrent les liens reçus).
// C'est lui qui désigne le compte, jamais la session déjà ouverte dans le
// navigateur (D21b).
export async function creerMotDePasse(
  jeton: unknown,
  motDePasse: unknown,
  compteOuvert: unknown,
  motif: unknown,
): Promise<ResultatCreation> {
  // Une Server Action est appelable par n'importe qui avec n'importe quoi
  if (
    typeof jeton !== "string" ||
    !jeton ||
    jeton.length > 200 ||
    typeof motDePasse !== "string" ||
    motDePasse.length < LONGUEUR_MINIMALE ||
    motDePasse.length > LONGUEUR_MAXIMALE
  ) {
    return { etat: "echec", compte: null };
  }

  const supabase = await createClient();
  let compte: string;

  if (typeof compteOuvert === "string") {
    // Nouvel essai après un mot de passe refusé : le lien a déjà servi, la
    // session doit être celle qu'il a ouverte, et aucune autre.
    const { data } = await supabase.auth.getUser();
    if (data.user?.id !== compteOuvert) return { etat: "lien-invalide" };
    compte = compteOuvert;
  } else {
    // Ouvre la session de ce client, à la place de celle du navigateur
    const { data, error } = await supabase.auth.verifyOtp({
      type: motif === "oubli" ? "recovery" : "invite",
      token_hash: jeton,
    });
    if (error?.code === "otp_expired") return { etat: "lien-invalide" };
    if (error || !data.user) {
      console.error("Mot de passe pro – vérification du lien:", error);
      return { etat: "echec", compte: null };
    }
    compte = data.user.id;
  }

  const { error } = await supabase.auth.updateUser({ password: motDePasse });
  if (error) {
    const message = decrireRefus(error);
    if (message) return { etat: "refuse", message, compte };
    console.error("Mot de passe pro – enregistrement:", error);
    return { etat: "echec", compte };
  }

  const { data: client } = await supabase
    .from("clients")
    .select("numero_client, types_client")
    .eq("auth_user_id", compte)
    .maybeSingle();

  return {
    etat: "cree",
    numeroClient: client?.numero_client ?? null,
    accesFord: client?.types_client?.includes("FORD") ?? false,
  };
}
