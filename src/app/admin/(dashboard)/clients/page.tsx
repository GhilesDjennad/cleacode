import { ClientsTable } from "@/components/admin/clients/ClientsTable";
import { MessageErreur } from "@/components/commun/MessageErreur";import { createAdminClient } from "@/lib/supabase/admin";
import type { Client } from "@/lib/types/client";

export default async function AdminClientsPage() {
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="p-6">
               <div className="max-w-xl">
          <MessageErreur
            message={`Erreur lors du chargement des clients : ${error.message}`}
          />
        </div>
      </div>
    );
  }

  const clients: Client[] = (data ?? []).map((row) => ({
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
    createdAt: row.created_at,
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Clients PRO</h1>
      <ClientsTable data={clients} />
    </div>
  );
}
