import { Suspense } from "react";
import type { Metadata } from "next";
import { AccesRefuse } from "@/components/acces-pro/AccesRefuse";
import { CatalogueFordClient } from "@/components/ford/CatalogueFordClient";
import { verifierAccesPro } from "@/lib/acces-pro/verifierAcces";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";
import type { CleFord } from "@/lib/types/cle-ford";

export const metadata: Metadata = {
  title: "Catalogue FORD - Cleacode",
};

export default async function CatalogueFordPage() {
  const acces = await verifierAccesPro("FORD");
  if (!acces.autorise) {
    return (
      <AccesRefuse
        raison={acces.raison}
        redirectVers="/catalogue-ford"
        nomCatalogue="Le catalogue FORD"
      />
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_ford")
    .select("id, reference_cleacode, references_ford, titre, prix, image")
    .order("reference_cleacode", { ascending: true });

  if (error) gererErreurChargement(error, "catalogue Ford");

  const cles: CleFord[] = (data ?? []).map((ligne) => ({
    id: ligne.id,
    referencesFord: ligne.references_ford ?? [],
    referenceCleacode: ligne.reference_cleacode,
    prix: ligne.prix,
    titre: ligne.titre ?? undefined,
    image: ligne.image ?? undefined,
  }));

  // La recherche est lue dans l'adresse (useSearchParams) : Next.js demande
  // une frontière Suspense autour
  return (
    <Suspense fallback={null}>
      <CatalogueFordClient cles={cles} />
    </Suspense>
  );
}
