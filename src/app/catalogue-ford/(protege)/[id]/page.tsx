import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FicheCleFordClient } from "@/components/ford/FicheCleFordClient";
import type { CleFord } from "@/lib/types/cle-ford";
import { verifierAccesPro } from "@/lib/acces-pro/verifierAcces";
import { AccesRefuse } from "@/components/acces-pro/AccesRefuse";
import { gererErreurChargement } from "@/lib/chargement";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function FicheCleFordPage({ params }: PageProps) {
  const { id } = await params;
  const acces = await verifierAccesPro("FORD");
  if (!acces.autorise) {
    return (
      <AccesRefuse
        raison={acces.raison}
        redirectVers={`/catalogue-ford/${id}`}
      />
    );
  }
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cles_ford")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    gererErreurChargement(error, "fiche cle Ford");
  }
  if (!data) {
    notFound();
  }

  const cleFord: CleFord = {
    id: data.id,
    referencesFord: data.references_ford ?? [],
    referenceCleacode: data.reference_cleacode,
    prix: data.prix,
    titre: data.titre ?? undefined,
    image: data.image ?? undefined,
  };

  return <FicheCleFordClient cleFord={cleFord} />;
}
