import { DemandesDevisTable } from "@/components/admin/demandes-devis/DemandesDevisTable";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DemandeDevis } from "@/lib/types/demande-devis";

export default async function AdminDemandesDevisPage() {
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin
    .from("demandes_devis")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="p-6">
        <div className="max-w-xl">
          <MessageErreur message="Erreur lors du chargement des demandes de devis." />
        </div>
      </div>
    );
  }

  const demandes: DemandeDevis[] = (data ?? []).map((row) => ({
    id: row.id,
    nom: row.nom,
    prenom: row.prenom,
    email: row.email,
    telephone: row.telephone,
    photoFacePath: row.photo_face_path,
    photoCotePath: row.photo_cote_path,
    statut: row.statut,
    montantDevis: row.montant_devis ?? undefined,
    montantRembourse: row.montant_rembourse ?? undefined,
    createdAt: row.created_at,
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Demandes de devis</h1>
      <DemandesDevisTable data={demandes} />
    </div>
  );
}
