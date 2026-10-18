"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MESSAGE_ECHEC = "Numéro client ou mot de passe incorrect.";
const MESSAGE_SUSPENDU =
  "Ce compte a été suspendu. Contactez-nous pour plus d'informations.";

type ResultatConnexion =
  | { success: true }
  | { success: false; message: string };

export async function connecterClientPro(
  numeroClient: unknown,
  motDePasse: unknown,
): Promise<ResultatConnexion> {
  // Une Server Action est appelable par n'importe qui avec n'importe quoi :
  // on ne fait pas confiance aux types annoncés par TypeScript.
  if (typeof numeroClient !== "string" || typeof motDePasse !== "string") {
    return { success: false, message: MESSAGE_ECHEC };
  }

  const numero = numeroClient.trim();
  if (!numero || numero.length > 50 || !motDePasse || motDePasse.length > 200) {
    return { success: false, message: MESSAGE_ECHEC };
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
  if (!client) {
    return { success: false, message: MESSAGE_ECHEC };
  }

  // 2. Vérifier le mot de passe. Les cookies de session sont posés par le client serveur.
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: client.email,
    password: motDePasse,
  });

  if (error) {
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
