import { CatalogueTable } from "@/components/admin/catalogue/CatalogueTable";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { createClient } from "@/lib/supabase/server";
import type { CleBrevetee } from "@/lib/types/catalogue";

export default async function AdminCataloguePage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_brevetees")
    .select("*")
    .order("marque_principale", { ascending: true });

  if (error) {
    return (
      <div className="p-6">
        <div className="max-w-xl">
          <MessageErreur
            message={`Erreur lors du chargement du catalogue : ${error.message}`}
          />
        </div>
      </div>
    );
  }

  const cles: CleBrevetee[] = (data ?? []).map((row) => ({
    reference: row.reference,
    marquePrincipale: row.marque_principale,
    modele: row.modele,
    marqueAlternative: row.marque_alternative ?? undefined,
    prix: row.prix,
    prixPro: row.prix_pro ?? undefined,
    type: row.type,
    delaiLivraison: row.delai_livraison ?? undefined,
    prerequis: row.prerequis ?? [],
    designation: row.designation?.length
      ? row.designation.join("\n")
      : undefined,
    image: row.image ?? undefined,
    attestations: row.attestations ?? [],
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Catalogue des clés brevetées</h1>
      <CatalogueTable data={cles} />
    </div>
  );
}
