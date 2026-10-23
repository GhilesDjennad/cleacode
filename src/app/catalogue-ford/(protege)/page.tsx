import { Suspense } from "react";
import { CircleAlert } from "lucide-react";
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
      <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert className="size-6" aria-hidden="true" />
        </div>
        <p className="max-w-md text-foreground">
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
