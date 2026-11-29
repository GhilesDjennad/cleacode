import { redirect } from "next/navigation";
import {
  jourDe,
  lireLignes,
  periodeDe,
  type CommandeFordAdmin,
} from "@/lib/admin/affichageCommandesFord";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { gererErreurChargement } from "@/lib/chargement";
import { createAdminClient } from "@/lib/supabase/admin";

const CONTEXTE = "Commandes FORD";

// Supabase renvoie au plus 1000 lignes par requête : les commandes sont lues
// par tranches, pour qu'aucune ne manque le jour où elles les dépassent
const TRANCHE = 1000;

export type CommandesFord = {
  // Toutes les commandes, de la plus récente à la plus ancienne
  commandes: CommandeFordAdmin[];
  // Le jour de la lecture (« 2026-11-26 », heure de Paris), d'où partent
  // « Aujourd'hui » et « Hier » : la page et le navigateur écrivent la même date
  aujourdhui: string;
};

type Client = ReturnType<typeof createAdminClient>;

// La clé de service ignore les règles d'accès de la base : la page vérifie le
// rôle elle-même (le layout le fait aussi, mais il n'est pas refait à chaque
// navigation dans l'administration).
export async function chargerCommandesFord(): Promise<CommandesFord> {
  if (!(await verifierAdmin())) redirect("/admin/login");
  const commandes = await lireCommandes(createAdminClient());
  return { commandes, aujourdhui: jourDe(Date.now()) };
}

async function lireCommandes(supabase: Client) {
  const commandes: CommandeFordAdmin[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("commandes_ford")
      .select(
        "id, client_id, lignes, total, facture_id, created_at, clients(numero_client, nom_societe)",
      )
      .order("created_at", { ascending: false })
      // Départage les commandes passées au même instant : aucune tranche ne
      // répète ni n'oublie une commande
      .order("id")
      .range(debut, debut + TRANCHE - 1);
    if (error) gererErreurChargement(error, CONTEXTE);

    const tranche = data ?? [];
    commandes.push(
      ...tranche.map((row) => {
        const client = lie(row.clients);
        return {
          id: row.id,
          clientId: row.client_id,
          numeroClient: client?.numero_client ?? "—",
          nomSociete: client?.nom_societe ?? undefined,
          date: row.created_at,
          periode: periodeDe(row.created_at),
          total: Number(row.total),
          lignes: lireLignes(row.lignes),
          factureId: row.facture_id ?? null,
        };
      }),
    );
    if (tranche.length < TRANCHE) return commandes;
  }
}

// La ressource liée clients(...) : un objet d'après les types générés de la
// base (clé étrangère client_id), un tableau d'une ligne sans eux
function lie<T>(valeur: T | T[] | null | undefined): T | null {
  return Array.isArray(valeur) ? (valeur[0] ?? null) : (valeur ?? null);
}
