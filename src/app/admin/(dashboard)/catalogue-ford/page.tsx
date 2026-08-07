import { CatalogueFordTable } from "@/components/admin/catalogue-ford/CatalogueFordTable";
import { createClient } from "@/lib/supabase/server";
import type { CleFord } from "@/lib/types/cle-ford";

export default async function AdminCatalogueFordPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_ford")
    .select("*")
    .order("reference_cleacode", { ascending: true });

  if (error) {
    return (
      <div className="p-6">
        <p className="text-destructive">
          Erreur lors du chargement du catalogue Ford : {error.message}
        </p>
      </div>
    );
  }

  const clesFord: CleFord[] = (data ?? []).map((row) => ({
    id: row.id,
    referencesFord: row.references_ford ?? [],
    referenceCleacode: row.reference_cleacode,
    titre: row.titre ?? undefined,
    prix: row.prix,
    image: row.image ?? undefined,
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Catalogue FORD</h1>
      <CatalogueFordTable data={clesFord} />
    </div>
  );
}
