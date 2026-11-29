import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FicheCleClient } from "@/components/catalogue/FicheCleClient";
import { colonnesCatalogue } from "@/lib/catalogue/colonnes";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";
import type { CleBrevetee } from "@/lib/types/catalogue";

type PageProps = {
  params: Promise<{ reference: string }>;
};

// La page et generateMetadata ont besoin de la même clé : avec cache(), une
// seule requête part vers Supabase pour les deux, le temps d'un rendu.
const chargerCle = cache(
  async (reference: string): Promise<CleBrevetee | null> => {
    const supabase = await createClient();

    // Le prix pro n'est demandé que si un utilisateur est connecté
    const { data: claimsData } = await supabase.auth.getClaims();
    const estConnecte = Boolean(claimsData?.claims);

    const { data, error } = await supabase
      .from("cles_brevetees")
      .select(colonnesCatalogue(estConnecte))
      .eq("reference", reference)
      .maybeSingle();

    if (error) gererErreurChargement(error, "fiche cle catalogue");
    if (!data) return null;

    return {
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
  },
);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { reference } = await params;
  const cle = await chargerCle(reference);
  if (!cle) return {};

  const nom = `${cle.marquePrincipale} ${cle.modele}`;
  return {
    title: `Clé brevetée ${nom}`,
    description: `Clé brevetée ${nom} (réf. ${cle.reference}) : commandez votre reproduction chez Cleacode, serrurier à Paris 11e.`,
  };
}

export default async function FicheClePage({ params }: PageProps) {
  const { reference } = await params;
  const cle = await chargerCle(reference);
  if (!cle) notFound();

  return <FicheCleClient cle={cle} />;
}
