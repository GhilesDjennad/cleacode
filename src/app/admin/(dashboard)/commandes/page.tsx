import { CommandesTable } from "@/components/admin/commandes/CommandesTable";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { createClient } from "@/lib/supabase/server";
import type { Commande } from "@/lib/types/commande";

export default async function AdminCommandesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("commandes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="p-6">
        <div className="max-w-xl">
          <MessageErreur
            message={`Erreur lors du chargement des commandes : ${error.message}`}
          />
        </div>
      </div>
    );
  }

  const { data: rembData, error: rembError } = await supabase
    .from("remboursements")
    .select("commande_id, montant");

  if (rembError) {
    return (
      <div className="p-6">
        <div className="max-w-xl">
          <MessageErreur
            message={`Erreur lors du chargement des remboursements : ${rembError.message}`}
          />
        </div>
      </div>
    );
  }

  const rembourseParCommande = new Map<string, number>();
  for (const r of rembData ?? []) {
    rembourseParCommande.set(
      r.commande_id,
      (rembourseParCommande.get(r.commande_id) ?? 0) + r.montant,
    );
  }

  const commandes: Commande[] = (data ?? []).map((row) => ({
    id: row.id,
    nom: row.nom,
    prenom: row.prenom,
    email: row.email,
    telephone: row.telephone,
    rue: row.rue,
    codePostal: row.code_postal,
    ville: row.ville,
    lignes: row.lignes,
    total: row.total,
    montantRembourse: rembourseParCommande.get(row.id) ?? 0,
    statut: row.statut,
    facturePath: row.facture_path ?? undefined,
    createdAt: row.created_at,
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Commandes</h1>
      <CommandesTable data={commandes} />
    </div>
  );
}
