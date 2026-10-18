"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MESSAGE_ECHEC = "Numéro client ou mot de passe incorrect.";
const MESSAGE_SUSPENDU =
  "Ce compte a été suspendu. Contactez-nous pour plus d'informations.";
const MESSAGE_CAPTCHA =
  "La vérification anti-robot a échoué. Veuillez réessayer.";

// Adresse qui n'a pas de compte. Elle sert à appeler Supabase même quand le numéro client
// est inconnu : le jeton anti-robot est alors vérifié dans tous les cas, et la réponse
// (message comme durée) ne dit rien sur l'existence du numéro.
const EMAIL_FACTICE = "compte-inexistant@cleacode.invalid";

type ResultatConnexion =
  | { success: true }
  | { success: false; message: string };

export async function connecterClientPro(
  numeroClient: unknown,
  motDePasse: unknown,
  jetonCaptcha: unknown,
): Promise<ResultatConnexion> {
  // Une Server Action est appelable par n'importe qui avec n'importe quoi :
  // on ne fait pas confiance aux types annoncés par TypeScript.
  if (
    typeof numeroClient !== "string" ||
    typeof motDePasse !== "string" ||
    typeof jetonCaptcha !== "string"
  ) {
    return { success: false, message: MESSAGE_ECHEC };
  }

  const numero = numeroClient.trim();
  if (!numero || numero.length > 50 || !motDePasse || motDePasse.length > 200) {
    return { success: false, message: MESSAGE_ECHEC };
  }

  // Ce test ne dépend pas du compte : il ne peut rien révéler sur son existence.
  if (!jetonCaptcha || jetonCaptcha.length > 2048) {
    return { success: false, message: MESSAGE_CAPTCHA };
  }

  // 1. Retrouver l'email du client. Il reste sur le serveur : le navigateur ne le voit jamais.
  const supabaseAdmin = createAdminClient();
  const { data: client, error: erreurRecherche } = await supabaseAdmin
    .from("clients")
    .select("email, actif")
    .eq("numero_client", numero)
    .maybeSingle();

  if (erreurRecherche) {
    console.error(
      "Connexion pro: erreur de recherche client:",
      erreurRecherche.message,
    );
  }

  // 2. Vérifier le mot de passe (et, une fois activé dans Supabase, le jeton anti-robot).
  //    Les cookies de session sont posés par le client serveur.
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: client?.email ?? EMAIL_FACTICE,
    password: motDePasse,
    options: { captchaToken: jetonCaptcha },
  });

  if (error) {
    const captchaRefuse = /captcha/i.test(error.message);
    return {
      success: false,
      message: captchaRefuse ? MESSAGE_CAPTCHA : MESSAGE_ECHEC,
    };
  }

  // Impossible en pratique (l'adresse factice n'a pas de compte), mais cela protège
  // d'une session créée pour un numéro inconnu et permet à TypeScript de savoir que client existe.
  if (!client) {
    await supabase.auth.signOut({ scope: "local" });
    return { success: false, message: MESSAGE_ECHEC };
  }

  // 3. Compte suspendu : on ne le révèle qu'à quelqu'un qui connaît le bon mot de passe,
  //    et on annule la session qu'on vient de créer (scope "local" = cette session seulement).
  if (!client.actif) {
    await supabase.auth.signOut({ scope: "local" });
    return { success: false, message: MESSAGE_SUSPENDU };
  }

  return { success: true };
}
