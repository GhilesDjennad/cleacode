import { CatalogueTelecommandesClient } from "@/components/catalogue-telecommandes/CatalogueTelecommandesClient";
import { createClient } from "@/lib/supabase/server";
import type { Telecommande } from "@/lib/types/telecommande";

export default async function CatalogueTelecommandesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("telecommandes")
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

  const telecommandes: Telecommande[] = (data ?? []).map((row) => ({
    id: row.id,
    marque: row.marque,
    original: row.original,
    frequenceMhz: row.frequence_mhz ?? undefined,
    nombreBoutons: row.nombre_boutons ?? undefined,
    prix: row.prix,
    image: row.image ?? undefined,
  }));

  return <CatalogueTelecommandesClient data={telecommandes} />;
}
