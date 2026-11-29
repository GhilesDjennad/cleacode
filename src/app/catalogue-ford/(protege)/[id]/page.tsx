import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccesRefuse } from "@/components/acces-pro/AccesRefuse";
import { FicheCleFordClient } from "@/components/ford/FicheCleFordClient";
import { verifierAccesPro } from "@/lib/acces-pro/verifierAcces";
import { gererErreurChargement } from "@/lib/chargement";
import { createClient } from "@/lib/supabase/server";
import type { CleFord } from "@/lib/types/cle-ford";

type PageProps = {
  params: Promise<{ id: string }>;
};

// Une adresse dont l'identifiant n'a pas la forme d'un uuid ne désigne
// aucune clé : page introuvable, sans requête (Postgres répondrait par une
// erreur, et la page d'erreur s'afficherait à la place)
const FORME_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// La page et generateMetadata ont besoin de la même clé : avec cache(), une
// seule vérification d'accès et une seule requête, le temps d'un rendu
const chargerFiche = cache(async (id: string) => {
  const acces = await verifierAccesPro("FORD");
  if (!acces.autorise || !FORME_UUID.test(id)) return { acces, cle: null };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cles_ford")
    .select("id, reference_cleacode, references_ford, titre, prix, image")
    .eq("id", id)
    .maybeSingle();

  if (error) gererErreurChargement(error, "fiche cle Ford");
  if (!data) return { acces, cle: null };

  const cle: CleFord = {
    id: data.id,
    referencesFord: data.references_ford ?? [],
    referenceCleacode: data.reference_cleacode,
    prix: data.prix,
    titre: data.titre ?? undefined,
    image: data.image ?? undefined,
  };
  return { acces, cle };
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { cle } = await chargerFiche(id);
  if (!cle) return { title: "Catalogue FORD - Cleacode" };

  // La référence d'abord : c'est elle qui reste lisible dans un onglet étroit
  const nom = cle.titre
    ? `${cle.referenceCleacode}, ${cle.titre}`
    : cle.referenceCleacode;
  return { title: `${nom} - Catalogue FORD - Cleacode` };
}

export default async function FicheCleFordPage({ params }: PageProps) {
  const { id } = await params;
  const { acces, cle } = await chargerFiche(id);

  if (!acces.autorise) {
    return (
      <AccesRefuse
        raison={acces.raison}
        redirectVers={`/catalogue-ford/${id}`}
        nomCatalogue="Le catalogue FORD"
      />
    );
  }
  if (!cle) notFound();

  return <FicheCleFordClient cleFord={cle} />;
}
