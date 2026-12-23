"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { SESSION_EXPIREE } from "@/lib/admin/messages";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { envoyerEmailInvitation } from "@/lib/email/invitationPro";

const MSG_EMAIL_PRIS =
  "Cette adresse email est déjà associée à un compte existant.";

// L'adresse de la page où le client crée son mot de passe
function lienInvitation(jeton: string, numeroClient: string) {
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  const parametres = new URLSearchParams({ jeton, client: numeroClient });
  return `${siteUrl}/acces-pro/creer-mot-de-passe?${parametres}`;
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
    return { success: false, message: SESSION_EXPIREE };
  }
  const supabaseAdmin = createAdminClient();
  const numeroClient = input.numeroClient.trim();
  const email = input.email.trim().toLowerCase();

  const { data: existant } = await supabaseAdmin
    .from("clients")
    .select("id")
    .eq("numero_client", numeroClient)
    .maybeSingle();

  if (existant) {
    return { success: false, message: "Ce numéro client est déjà utilisé." };
  }

  // À vérifier avant de créer le lien : un nouveau lien annulerait celui
  // qu'un client déjà invité n'a pas encore ouvert.
  const { data: emailPris, error: erreurEmail } = await supabaseAdmin
    .from("clients")
    .select("id")
    .eq("email", email)
    .limit(1);

  if (erreurEmail) {
    console.error("Erreur vérification de l'email:", erreurEmail);
    return {
      success: false,
      message: "L'invitation n'a pas pu être créée. Réessayez dans un instant.",
    };
  }
  if (emailPris.length > 0) {
    return { success: false, message: MSG_EMAIL_PRIS };
  }

  // Crée le compte et son lien, sans envoyer d'e-mail : c'est nous qui
  // l'envoyons, avec une adresse qui mène directement à notre page.
  const { data: invite, error: erreurInvite } =
    await supabaseAdmin.auth.admin.generateLink({ type: "invite", email });

  if (erreurInvite || !invite?.user) {
    console.error("Erreur invitation Supabase:", erreurInvite);
    return {
      success: false,
      message:
        erreurInvite?.code === "email_exists"
          ? MSG_EMAIL_PRIS
          : "L'invitation n'a pas pu être créée. Réessayez dans un instant.",
    };
  }

  const compteId = invite.user.id;

  // Compte déjà rattaché à une fiche (invité sous une autre écriture de
  // l'adresse) : on s'arrête là, l'annulation ci-dessous le supprimerait.
  const { data: fiches, error: erreurFiches } = await supabaseAdmin
    .from("clients")
    .select("id")
    .eq("auth_user_id", compteId)
    .limit(1);

  if (erreurFiches || fiches.length > 0) {
    if (erreurFiches) console.error("Erreur lecture fiche:", erreurFiches);
    return {
      success: false,
      message: erreurFiches
        ? "L'invitation n'a pas pu être créée. Réessayez dans un instant."
        : MSG_EMAIL_PRIS,
    };
  }

  // Rien ne doit rester d'une invitation qui n'aboutit pas : sinon l'adresse
  // ou le numéro client seraient pris, et l'admin ne pourrait pas réessayer.
  async function annulerInvitation() {
    const { error: erreurFiche } = await supabaseAdmin
      .from("clients")
      .delete()
      .eq("auth_user_id", compteId);
    const { error: erreurCompte } =
      await supabaseAdmin.auth.admin.deleteUser(compteId);
    if (erreurFiche || erreurCompte) {
      console.error(
        "Invitation annulée incomplètement:",
        erreurFiche ?? erreurCompte,
      );
    }
  }

  const adressesFiltrees = (input.adresses ?? []).filter(
    (a) => a.trim() !== "",
  );

  const { error: erreurInsert } = await supabaseAdmin.from("clients").insert({
    auth_user_id: compteId,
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
    await annulerInvitation();
    return {
      success: false,
      message:
        "La fiche n'a pas pu être enregistrée. Réessayez dans un instant.",
    };
  }

  const envoye = await envoyerEmailInvitation({
    email,
    numeroClient,
    lien: lienInvitation(invite.properties.hashed_token, numeroClient),
  });

  if (!envoye) {
    await annulerInvitation();
    return {
      success: false,
      message:
        "L'e-mail d'invitation n'est pas parti : le client n'a pas été créé. Vérifiez l'adresse, puis réessayez.",
    };
  }

  return { success: true };
}

// Nouveau lien pour un client qui n'a pas encore créé son mot de passe. Le
// lien précédent ne fonctionne plus.
export async function renvoyerInvitation(clientId: string) {
  if (!(await verifierAdmin())) {
    return { success: false, message: SESSION_EXPIREE };
  }
  const supabaseAdmin = createAdminClient();

  const { data: client, error: erreurLecture } = await supabaseAdmin
    .from("clients")
    .select("auth_user_id, numero_client, email, actif")
    .eq("id", clientId)
    .maybeSingle();

  if (erreurLecture) {
    console.error("Erreur lecture client avant renvoi:", erreurLecture);
    return {
      success: false,
      message:
        "L'invitation n'a pas pu être renvoyée. Réessayez dans un instant.",
    };
  }
  if (!client) {
    return { success: false, message: "Client introuvable." };
  }
  if (!client.actif) {
    return {
      success: false,
      message:
        "Ce compte est suspendu. Réactivez-le avant de renvoyer l'invitation.",
    };
  }

  const { data: invite, error: erreurInvite } =
    await supabaseAdmin.auth.admin.generateLink({
      type: "invite",
      email: client.email,
    });

  if (erreurInvite || !invite?.user) {
    if (erreurInvite?.code === "email_exists") {
      return {
        success: false,
        message: "Ce client a déjà créé son mot de passe.",
      };
    }
    console.error("Erreur renvoi de l'invitation:", erreurInvite);
    return {
      success: false,
      message:
        "L'invitation n'a pas pu être renvoyée. Réessayez dans un instant.",
    };
  }

  // Le compte de la fiche n'existe plus : Supabase vient d'en créer un autre,
  // qui n'ouvrirait pas cet espace pro
  if (invite.user.id !== client.auth_user_id) {
    console.error("Renvoi d'invitation: compte absent pour", clientId);
    return {
      success: false,
      message:
        "Le compte de ce client est introuvable. Supprimez sa fiche, puis invitez-le de nouveau.",
    };
  }

  const envoye = await envoyerEmailInvitation({
    email: client.email,
    numeroClient: client.numero_client,
    lien: lienInvitation(invite.properties.hashed_token, client.numero_client),
  });

  return envoye
    ? { success: true }
    : {
        success: false,
        message:
          "L'e-mail d'invitation n'est pas parti. Réessayez dans un instant.",
      };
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
    return { success: false, message: SESSION_EXPIREE };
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
    return { success: false, message: SESSION_EXPIREE };
  }
  const supabaseAdmin = createAdminClient();

  const { data: client, error: erreurLecture } = await supabaseAdmin
    .from("clients")
    .select("auth_user_id")
    .eq("id", clientId)
    .maybeSingle();

  if (erreurLecture) {
    console.error("Erreur lecture client avant suppression:", erreurLecture);
    return { success: false, message: "Impossible de supprimer ce client." };
  }
  if (!client) {
    return { success: false, message: "Client introuvable." };
  }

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
