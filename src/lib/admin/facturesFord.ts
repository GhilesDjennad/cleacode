import { redirect } from "next/navigation";
import {
  arrondir,
  periodeDe,
  type MoisAFacturer,
} from "@/lib/admin/affichageFacturesFord";
import { verifierAdmin } from "@/lib/admin/verifierAdmin";
import { gererErreurChargement } from "@/lib/chargement";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FactureFord } from "@/lib/types/commande-ford";

const CONTEXTE = "Factures FORD";

// Supabase renvoie au plus 1000 lignes par requête : les listes sont lues par
// tranches, pour que rien ne manque le jour où elles les dépassent
const TRANCHE = 1000;

export type Facturation = {
  // Toutes les factures, du mois le plus récent au plus ancien
  factures: FactureFord[];
  // Les mois qui ont des commandes sans facture, du plus récent au plus ancien
  aFacturer: MoisAFacturer[];
};

type Client = ReturnType<typeof createAdminClient>;

// La clé de service ignore les règles d'accès de la base : la page vérifie le
// rôle elle-même (le layout le fait aussi, mais il n'est pas refait à chaque
// navigation dans l'administration).
export async function chargerFacturation(): Promise<Facturation> {
  if (!(await verifierAdmin())) redirect("/admin/login");
  const supabase = createAdminClient();
  const maintenant = Date.now();
  const [factures, sansFacture] = await Promise.all([
    lireFactures(supabase),
    lireCommandesSansFacture(supabase),
  ]);
  return { factures, aFacturer: regrouper(sansFacture, periodeDe(maintenant)) };
}

async function lireFactures(supabase: Client) {
  const factures: FactureFord[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("factures_ford")
      .select(
        "id, client_id, periode, montant_total, created_at, clients(numero_client, nom_societe)",
      )
      .order("periode", { ascending: false })
      .order("created_at", { ascending: false })
      // Départage les factures créées au même instant : aucune tranche ne
      // répète ni n'oublie une facture
      .order("id")
      .range(debut, debut + TRANCHE - 1);
    if (error) gererErreurChargement(error, `${CONTEXTE} – factures`);

    const tranche = data ?? [];
    factures.push(
      ...tranche.map((row) => {
        const client = lie(row.clients);
        return {
          id: row.id,
          clientId: row.client_id,
          numeroClient: client?.numero_client ?? "—",
          nomSociete: client?.nom_societe ?? undefined,
          periode: row.periode,
          montantTotal: Number(row.montant_total),
          createdAt: row.created_at,
        };
      }),
    );
    if (tranche.length < TRANCHE) return factures;
  }
}

// La ressource liée clients(...) : un objet d'après les types générés de la
// base (clé étrangère client_id), un tableau d'une ligne sans eux
function lie<T>(valeur: T | T[] | null | undefined): T | null {
  return Array.isArray(valeur) ? (valeur[0] ?? null) : (valeur ?? null);
}

type CommandeSansFacture = { clientId: string; total: number; periode: string };

async function lireCommandesSansFacture(supabase: Client) {
  const commandes: CommandeSansFacture[] = [];
  for (let debut = 0; ; debut += TRANCHE) {
    const { data, error } = await supabase
      .from("commandes_ford")
      .select("id, client_id, total, created_at")
      .is("facture_id", null)
      .order("created_at")
      .order("id")
      .range(debut, debut + TRANCHE - 1);
    if (error)
      gererErreurChargement(error, `${CONTEXTE} – commandes à facturer`);

    const tranche = data ?? [];
    commandes.push(
      ...tranche.map((row) => ({
        clientId: String(row.client_id),
        total: Number(row.total),
        // Le mois de la commande, à l'heure de Paris
        periode: periodeDe(row.created_at),
      })),
    );
    if (tranche.length < TRANCHE) return commandes;
  }
}

function regrouper(
  commandes: CommandeSansFacture[],
  periodeCourante: string,
): MoisAFacturer[] {
  const parMois = new Map<
    string,
    { commandes: number; clients: Set<string>; montant: number }
  >();
  for (const commande of commandes) {
    const mois = parMois.get(commande.periode) ?? {
      commandes: 0,
      clients: new Set<string>(),
      montant: 0,
    };
    mois.commandes += 1;
    mois.clients.add(commande.clientId);
    mois.montant += commande.total;
    parMois.set(commande.periode, mois);
  }
  return [...parMois]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([periode, mois]) => ({
      periode,
      commandes: mois.commandes,
      clients: mois.clients.size,
      montant: arrondir(mois.montant),
      enCours: periode >= periodeCourante,
    }));
}
