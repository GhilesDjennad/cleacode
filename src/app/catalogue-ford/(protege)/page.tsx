import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { CatalogueFordClient } from "@/components/ford/CatalogueFordClient";
import type { CleFord } from "@/lib/types/cle-ford";
import { verifierAccesPro } from "@/lib/acces-pro/verifierAcces";
import { AccesRefuse } from "@/components/acces-pro/AccesRefuse";

export default async function CatalogueFordPage() {
  const acces = await verifierAccesPro("FORD");
  if (!acces.autorise) {
    return <AccesRefuse raison={acces.raison} redirectVers="/catalogue-ford" />;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_ford")
    .select("*")
    .order("reference_cleacode", { ascending: true });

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

  const clesFord: CleFord[] = (data ?? []).map((row) => ({
    id: row.id,
    referencesFord: row.references_ford ?? [],
    referenceCleacode: row.reference_cleacode,
    prix: row.prix,
    titre: row.titre ?? undefined,
    image: row.image ?? undefined,
  }));

  return (
    <Suspense fallback={null}>
      <CatalogueFordClient data={clesFord} />
    </Suspense>
  );
}
