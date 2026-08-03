import { AnnonceForm } from "@/components/admin/annonce/AnnonceForm";
import { createClient } from "@/lib/supabase/server";
import type { AnnonceSite } from "@/lib/types/annonce";

export default async function AdminAnnoncePage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("annonce_site")
    .select("actif, message")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return (
      <div className="p-6">
        <p className="text-destructive">
          Erreur lors du chargement de l&apos;annonce.
        </p>
      </div>
    );
  }

  const annonce: AnnonceSite = { actif: data.actif, message: data.message };

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Annonce du site</h1>
      <AnnonceForm annonce={annonce} />
    </div>
  );
}
