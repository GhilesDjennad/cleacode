import { CatalogueBadgesClient } from "@/components/catalogue-badges/CatalogueBadgesClient";
import { createClient } from "@/lib/supabase/server";
import type { Badge } from "@/lib/types/badge";

export default async function CatalogueBadgesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("badges")
    .select("*")
    .order("marque", { ascending: true });

  if (error) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-destructive">
          Une erreur est survenue lors du chargement du catalogue. Veuillez
          réessayer plus tard.
        </p>
      </main>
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

  return <CatalogueBadgesClient data={badges} />;
}
