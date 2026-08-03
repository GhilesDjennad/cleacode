import { BadgesTable } from "@/components/admin/badges/BadgesTable";
import { createClient } from "@/lib/supabase/server";
import type { Badge } from "@/lib/types/badge";

export default async function AdminBadgesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("badges")
    .select("*")
    .order("marque", { ascending: true });

  if (error) {
    return (
      <div className="p-6">
        <p className="text-destructive">
          Erreur lors du chargement des badges : {error.message}
        </p>
      </div>
    );
  }

  const badges: Badge[] = (data ?? []).map((row) => ({
    id: row.id,
    marque: row.marque,
    popularite: row.popularite ?? undefined,
    frequence: row.frequence ?? undefined,
    couleur: row.couleur ?? undefined,
    copieInfo: row.copie_info ?? undefined,
    prix: row.prix,
    image: row.image ?? undefined,
  }));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Badges</h1>
      <BadgesTable data={badges} />
    </div>
  );
}
