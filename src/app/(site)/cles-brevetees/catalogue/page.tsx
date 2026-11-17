import type { Metadata } from "next";
import { CircleAlert } from "lucide-react";
import { CatalogueClient } from "@/components/catalogue/CatalogueClient";
import { createClient } from "@/lib/supabase/server";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { colonnesCatalogue } from "@/lib/catalogue/colonnes";

export const metadata: Metadata = {
  title: "Catalogue clés brevetées - Cleacode",
  description:
    "Parcourez notre sélection de clés brevetées disponibles à la reproduction et commandez le double de votre clé en ligne.",
};

export default async function CataloguePage() {
  const supabase = await createClient();

  // Le prix pro n'est demandé que si un utilisateur est connecté
  const { data: claimsData } = await supabase.auth.getClaims();
  const estConnecte = !!claimsData?.claims;

  const { data, error } = await supabase
    .from("cles_brevetees")
    .select(colonnesCatalogue(estConnecte))
    .order("marque_principale", { ascending: true });

  if (error) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert className="size-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-balance">
          Catalogue indisponible
        </h1>
        <p className="max-w-md text-foreground">
          Une erreur est survenue lors du chargement du catalogue. Veuillez
          réessayer plus tard.
        </p>
      </main>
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

  return <CatalogueClient data={cles} />;
}
