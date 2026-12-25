"use server";

import { after } from "next/server";
import { envoyerEmailMotDePasseOublie } from "@/lib/email/motDePasseOublie";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifierJetonTurnstile } from "@/lib/turnstile";

// Une seconde demande dans la minute n'envoie rien : son lien annulerait celui
// de l'e-mail qui est en train d'arriver.
const DELAI_ENTRE_DEMANDES_MS = 60_000;

type ResultatDemande = { success: true } | { success: false; message: string };

async function envoyerLien(adresse: string) {
  const supabaseAdmin = createAdminClient();

  const { data: client, error: erreurClient } = await supabaseAdmin
    .from("clients")
    .select("auth_user_id, numero_client")
    .eq("email", adresse)
    .eq("actif", true)
    .maybeSingle();
  if (erreurClient) throw new Error(erreurClient.message);
  if (!client?.auth_user_id) return;

  const { data: compte, error: erreurCompte } =
    await supabaseAdmin.auth.admin.getUserById(client.auth_user_id);
  if (erreurCompte) throw erreurCompte;
  const derniereDemande = compte.user.recovery_sent_at;
  if (
    !compte.user.email ||
    (derniereDemande &&
      Date.now() - Date.parse(derniereDemande) < DELAI_ENTRE_DEMANDES_MS)
  ) {
    return;
  }

  // Crée le lien sans envoyer d'e-mail : c'est nous qui l'envoyons, avec une
  // adresse qui mène directement à notre page.
  const { data: lien, error: erreurLien } =
    await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email: compte.user.email,
    });
  if (erreurLien) throw erreurLien;

  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  const parametres = new URLSearchParams({
    jeton: lien.properties.hashed_token,
    client: client.numero_client,
  });
  await envoyerEmailMotDePasseOublie({
    email: compte.user.email,
    numeroClient: client.numero_client,
    lien: `${siteUrl}/acces-pro/nouveau-mot-de-passe?${parametres}`,
  });
}

export async function demanderNouveauMotDePasse(
  email: unknown,
  jetonCaptcha: unknown,
): Promise<ResultatDemande> {
  // Une Server Action est appelable par n'importe qui avec n'importe quoi
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    typeof jetonCaptcha !== "string" ||
    jetonCaptcha.length > 2048 ||
    !(await verifierJetonTurnstile(jetonCaptcha))
  ) {
    return {
      success: false,
      message: "La vérification anti-robot a échoué. Réessayez.",
    };
  }

  // Après la réponse, la même dans tous les cas : ni son texte ni sa durée ne
  // disent si l'adresse a un compte. Un échec s'écrit dans les journaux.
  const adresse = email.trim().toLowerCase();
  after(() => envoyerLien(adresse));
  return { success: true };
}
