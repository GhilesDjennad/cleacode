import { CommandesFordTable } from "@/components/admin/commandes-ford/CommandesFordTable";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";

export default async function AdminCommandesFordPage() {
  const supabaseAdmin = createAdminClient();

  const { data: commandesData, error: erreurCommandes } = await supabaseAdmin
    .from("commandes_ford")
    .select("*, clients(numero_client, nom_societe)")
    .order("created_at", { ascending: false });

  const { data: facturesData, error: erreurFactures } = await supabaseAdmin
    .from("factures_ford")
    .select("*, clients(numero_client, nom_societe)")
    .order("created_at", { ascending: false });

  if (erreurCommandes || erreurFactures) {
    return (
      <div className="p-6">
        <p className="text-destructive">
          Erreur lors du chargement des commandes FORD.
        </p>
      </div>
    );
  }

  const commandes: CommandeFord[] = (commandesData ?? []).map((row) => ({
    id: row.id,
    clientId: row.client_id,
    numeroClient: row.clients?.numero_client ?? "—",
    nomSociete: row.clients?.nom_societe ?? undefined,
    lignes: row.lignes ?? [],
    total: row.total,
    statut: row.statut,
    factureId: row.facture_id ?? undefined,
    createdAt: row.created_at,
  }));

  const factures: FactureFord[] = (facturesData ?? []).map((row) => ({
    id: row.id,
    clientId: row.client_id,
    numeroClient: row.clients?.numero_client ?? "—",
    nomSociete: row.clients?.nom_societe ?? undefined,
    periode: row.periode,
    montantTotal: row.montant_total,
    createdAt: row.created_at,
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Commandes FORD</h1>
      <CommandesFordTable commandes={commandes} factures={factures} />
    </div>
  );
}
