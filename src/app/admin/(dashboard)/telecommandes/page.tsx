import { TelecommandesTable } from "@/components/admin/telecommandes/TelecommandesTable";
import { createClient } from "@/lib/supabase/server";
import type { Telecommande } from "@/lib/types/telecommande";

export default async function AdminTelecommandesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("telecommandes")
    .select("*")
    .order("marque", { ascending: true });

  if (error) {
    return (
      <div className="p-6">
        <p className="text-destructive">
          Erreur lors du chargement des télécommandes : {error.message}
        </p>
      </div>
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

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Télécommandes</h1>
      <TelecommandesTable data={telecommandes} />
    </div>
  );
}
