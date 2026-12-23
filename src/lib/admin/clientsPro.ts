import { redirect } from "next/navigation";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { gererErreurChargement } from "@/lib/chargement";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Client } from "@/lib/types/client";

const CONTEXTE = "Clients pro";

// Les colonnes de Client, et le compte de connexion pour l'invitation
const COLONNES =
  "id, auth_user_id, numero_client, email, nom_societe, adresses, code_postal, ville, pays, telephone, portable, note, types_client, actif, created_at";

// Supabase renvoie au plus 1000 lignes par requête : la liste est lue par
// tranches, pour qu'aucun client ne manque le jour où ils les dépassent
const TRANCHE = 1000;

// Les comptes dont l'invitation attend encore, avec la date du dernier envoi.
// Supabase confirme l'adresse quand le lien sert : une adresse non confirmée est
// donc un mot de passe jamais créé.
async function chargerInvitations(
  supabase: ReturnType<typeof createAdminClient>,
): Promise<Map<string, string>> {
  const invitations = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: TRANCHE,
    });
    // Une information en plus : son absence ne doit pas empêcher d'ouvrir la liste
    if (error) {
      console.error(`${CONTEXTE} – invitations en attente :`, error);
      return invitations;
    }
    for (const compte of data.users) {
      if (compte.email_confirmed_at) continue;
      invitations.set(
        compte.id,
        compte.confirmation_sent_at ?? compte.invited_at ?? compte.created_at,
      );
    }
    if (data.users.length < TRANCHE) return invitations;
  }
}

// Tous les clients, du plus récent au plus ancien. La clé de service ignore
// les règles d'accès de la base : la page vérifie le rôle elle-même (le
// layout le fait aussi, mais il n'est pas refait à chaque navigation).
export async function chargerClients(): Promise<Client[]> {
  if (!(await verifierAdmin())) redirect("/admin/login");
  const supabase = createAdminClient();
  const invitations = await chargerInvitations(supabase);

  const clients: Client[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("clients")
      .select(COLONNES)
      .order("created_at", { ascending: false })
      // Départage les clients créés au même instant : aucune tranche ne
      // répète ni n'oublie un client
      .order("id")
      .range(debut, debut + TRANCHE - 1);
    if (error) gererErreurChargement(error, CONTEXTE);

    const tranche = data ?? [];
    clients.push(
      ...tranche.map((row) => ({
        id: row.id,
        numeroClient: row.numero_client,
        email: row.email,
        nomSociete: row.nom_societe ?? undefined,
        adresses: row.adresses ?? undefined,
        codePostal: row.code_postal ?? undefined,
        ville: row.ville ?? undefined,
        pays: row.pays ?? undefined,
        telephone: row.telephone ?? undefined,
        portable: row.portable ?? undefined,
        note: row.note ?? undefined,
        typesClient: row.types_client ?? [],
        actif: row.actif,
        invitationEnvoyeeLe: invitations.get(row.auth_user_id),
        createdAt: row.created_at,
      })),
    );
    if (tranche.length < TRANCHE) return clients;
  }
}
