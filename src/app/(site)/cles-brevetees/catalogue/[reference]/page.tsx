import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FicheCleClient } from "@/components/catalogue/FicheCleClient";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { colonnesCatalogue } from "@/lib/catalogue/colonnes";
import { gererErreurChargement } from "@/lib/chargement";

type PageProps = {
  params: Promise<{ reference: string }>;
};

export default async function FicheClePage({ params }: PageProps) {
  const { reference } = await params;
  const supabase = await createClient();

  // Le prix pro n'est demandé que si un utilisateur est connecté
  const { data: claimsData } = await supabase.auth.getClaims();
  const estConnecte = !!claimsData?.claims;

  const { data, error } = await supabase
    .from("cles_brevetees")
    .select(colonnesCatalogue(estConnecte))
    .eq("reference", reference)
    .maybeSingle();

  if (error) {
    gererErreurChargement(error, "fiche cle catalogue");
  }
  if (!data) {
    notFound();
  }
  const cle: CleBrevetee = {
    reference: data.reference,
    marquePrincipale: data.marque_principale,
    modele: data.modele,
    marqueAlternative: data.marque_alternative ?? undefined,
    prix: data.prix,
    prixPro: data.prix_pro ?? undefined,
    type: data.type,
    delaiLivraison: data.delai_livraison ?? undefined,
    prerequis: data.prerequis ?? [],
    designation: data.designation?.length
      ? data.designation.join("\n")
      : undefined,
    supplementSansCarte: data.supplement_sans_carte ?? undefined,
    image: data.image ?? undefined,
    attestations: data.attestations ?? [],
  };

  return <FicheCleClient cle={cle} />;
}
