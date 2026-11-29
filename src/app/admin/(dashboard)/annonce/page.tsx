import type { Metadata } from "next";
import { EditeurAnnonce } from "@/components/admin/annonce/EditeurAnnonce";
import { MessageErreur } from "@/components/commun/MessageErreur";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Annonce du site",
};

export default async function AnnonceAdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("annonce_site")
    .select("actif, message")
    .eq("id", 1)
    .single();

  return (
    // Deux colonnes quand la page est assez large (barre latérale comprise)
    <div className="@container/annonce p-4 sm:p-6 lg:p-8">
      <header className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight">
          Annonce du site
        </h1>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Un bandeau en haut de toutes les pages, pour prévenir vos visiteurs
          d&apos;une fermeture, d&apos;horaires modifiés ou d&apos;un retard.
        </p>
      </header>

      {error || !data ? (
        <div className="mt-8 max-w-xl">
          <MessageErreur message="L'annonce n'a pas pu être chargée. Rechargez la page dans un instant." />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 @4xl/annonce:grid-cols-2 @4xl/annonce:items-start">
          <EditeurAnnonce
            annonce={{ actif: data.actif, message: data.message }}
          />
        </div>
      )}
    </div>
  );
}
