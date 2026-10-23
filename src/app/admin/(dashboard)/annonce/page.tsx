import { Megaphone } from "lucide-react";
import { AnnonceForm } from "@/components/admin/annonce/AnnonceForm";
import { MessageErreur } from "@/components/commun/MessageErreur";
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
        <div className="max-w-xl">
          <MessageErreur message="Erreur lors du chargement de l'annonce." />
        </div>
      </div>
    );
  }

  const annonce: AnnonceSite = { actif: data.actif, message: data.message };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
          <Megaphone className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Annonce du site</h1>
          <p className="text-sm text-muted-foreground">
            Préviens tes visiteurs d&apos;une info importante, directement sur
            le site.
          </p>
        </div>
      </div>
      <AnnonceForm annonce={annonce} />
    </div>
  );
}
