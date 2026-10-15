"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";

export async function resoudreEmailClient(numeroClient: string) {
  const supabaseAdmin = createAdminClient();

  const { data, error } = await supabaseAdmin
    .from("clients")
    .select("email, actif")
    .eq("numero_client", numeroClient.trim())
    .maybeSingle();

  if (error || !data) {
    return { success: false as const, raison: "introuvable" as const };
  }

  if (!data.actif) {
    return { success: false as const, raison: "suspendu" as const };
  }

  return { success: true as const, email: data.email };
}

type NouveauClient = {
  numeroClient: string;
  email: string;
  nomSociete?: string;
  adresses?: string[];
  codePostal?: string;
  ville?: string;
  pays?: string;
  telephone?: string;
  portable?: string;
  note?: string;
  typesClient?: string[];
};

export async function inviterClient(input: NouveauClient) {
  if (!(await verifierAdmin())) {
    return { success: false, message: "Accès refusé." };
  }
  const supabaseAdmin = createAdminClient();
  const numeroClient = input.numeroClient.trim();
  const email = input.email.trim();

  const { data: existant } = await supabaseAdmin
    .from("clients")
    .select("id")
    .eq("numero_client", numeroClient)
    .maybeSingle();

  if (existant) {
    return { success: false, message: "Ce numéro client est déjà utilisé." };
  }

  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

  const { data: invite, error: erreurInvite } =
    await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${siteUrl}/acces-pro/creer-mot-de-passe`,
    });

  if (erreurInvite || !invite?.user) {
    console.error("Erreur invitation Supabase:", erreurInvite);
    const dejaUtilise = erreurInvite?.message
      ?.toLowerCase()
      .includes("already been registered");
    return {
      success: false,
      message: dejaUtilise
        ? "Cette adresse email est déjà associée à un compte existant."
        : `Impossible d'envoyer l'invitation : ${erreurInvite?.message ?? "erreur inconnue"}`,
    };
  }

  const adressesFiltrees = (input.adresses ?? []).filter(
    (a) => a.trim() !== "",
  );

  const { error: erreurInsert } = await supabaseAdmin.from("clients").insert({
    auth_user_id: invite.user.id,
    numero_client: numeroClient,
    email,
    nom_societe: input.nomSociete?.trim() || null,
    adresses: adressesFiltrees.length > 0 ? adressesFiltrees : null,
    code_postal: input.codePostal?.trim() || null,
    ville: input.ville?.trim() || null,
    pays: input.pays?.trim() || null,
    telephone: input.telephone?.trim() || null,
    portable: input.portable?.trim() || null,
    note: input.note?.trim() || null,
    types_client: input.typesClient ?? [],
    actif: true,
  });

  if (erreurInsert) {
    console.error("Erreur création fiche client:", erreurInsert);
    return {
      success: false,
      message:
        "Le compte a été créé mais l'enregistrement a échoué. Contacte le support.",
    };
  }

  return { success: true };
}

export async function toggleClientActif(clientId: string, actif: boolean) {
  if (!(await verifierAdmin())) {
    return { success: false };
  }
  const supabaseAdmin = createAdminClient();

  const { error } = await supabaseAdmin
    .from("clients")
    .update({ actif })
    .eq("id", clientId);

  if (error) {
    return { success: false };
  }

  return { success: true };
}

type ModificationClient = {
  numeroClient: string;
  nomSociete?: string;
  adresses?: string[];
  codePostal?: string;
  ville?: string;
  pays?: string;
  telephone?: string;
  portable?: string;
  note?: string;
  typesClient?: string[];
  actif?: boolean;
};

export async function modifierClient(
  clientId: string,
  input: ModificationClient,
) {
  if (!(await verifierAdmin())) {
    return { success: false, message: "Accès refusé." };
  }
  const supabaseAdmin = createAdminClient();
  const numeroClient = input.numeroClient.trim();

  const { data: existant } = await supabaseAdmin
    .from("clients")
    .select("id")
    .eq("numero_client", numeroClient)
    .neq("id", clientId)
    .maybeSingle();

  if (existant) {
    return { success: false, message: "Ce numéro client est déjà utilisé." };
  }

  const adressesFiltrees = (input.adresses ?? []).filter(
    (a) => a.trim() !== "",
  );

  const { error } = await supabaseAdmin
    .from("clients")
    .update({
      numero_client: numeroClient,
      nom_societe: input.nomSociete?.trim() || null,
      adresses: adressesFiltrees.length > 0 ? adressesFiltrees : null,
      code_postal: input.codePostal?.trim() || null,
      ville: input.ville?.trim() || null,
      pays: input.pays?.trim() || null,
      telephone: input.telephone?.trim() || null,
      portable: input.portable?.trim() || null,
      note: input.note?.trim() || null,
      types_client: input.typesClient ?? [],
      actif: input.actif,
    })
    .eq("id", clientId);

  if (error) {
    console.error("Erreur modification client:", error);
    return { success: false, message: "Impossible de modifier ce client." };
  }

  return { success: true };
}

export async function supprimerClient(clientId: string) {
  if (!(await verifierAdmin())) {
    return { success: false, message: "Accès refusé." };
  }
  const supabaseAdmin = createAdminClient();

  const { data: client } = await supabaseAdmin
    .from("clients")
    .select("auth_user_id")
    .eq("id", clientId)
    .single();

  const { error: erreurSuppression } = await supabaseAdmin
    .from("clients")
    .delete()
    .eq("id", clientId);

  if (erreurSuppression) {
    console.error("Erreur suppression client:", erreurSuppression);
    return { success: false, message: "Impossible de supprimer ce client." };
  }

  if (client?.auth_user_id) {
    const { error: erreurAuth } = await supabaseAdmin.auth.admin.deleteUser(
      client.auth_user_id,
    );
    if (erreurAuth) {
      console.error("Erreur suppression compte Auth:", erreurAuth);
    }
  }

  return { success: true };
}

export async function verifierDependancesClient(clientId: string) {
  if (!(await verifierAdmin())) {
    return { commandes: 0, factures: 0 };
  } 
  const supabaseAdmin = createAdminClient();

  const { count: nbCommandes } = await supabaseAdmin
    .from("commandes_ford")
    .select("id", { count: "exact", head: true })
    .eq("client_id", clientId);

  const { count: nbFactures } = await supabaseAdmin
    .from("factures_ford")
    .select("id", { count: "exact", head: true })
    .eq("client_id", clientId);

  return {
    commandes: nbCommandes ?? 0,
    factures: nbFactures ?? 0,
  };
}
