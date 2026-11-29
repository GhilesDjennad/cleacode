import type { Metadata } from "next";
import { CircleAlert, Phone, RotateCw } from "lucide-react";
import { CatalogueClient } from "@/components/catalogue/CatalogueClient";
import { LienBouton } from "@/components/commun/LienBouton";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { colonnesCatalogue } from "@/lib/catalogue/colonnes";
import { createClient } from "@/lib/supabase/server";
import type { CleBrevetee } from "@/lib/types/catalogue";

export const metadata: Metadata = {
  title: "Catalogue clés brevetées - Cleacode",
  description:
    "Parcourez notre sélection de clés brevetées disponibles à la reproduction et commandez le double de votre clé en ligne.",
};

const CHEMIN_CATALOGUE = "/cles-brevetees/catalogue";

// Tout le catalogue est chargé ici, une fois : la recherche et « Afficher
// plus » travaillent ensuite dans le navigateur, sans revenir au serveur.
export default async function CataloguePage() {
  const supabase = await createClient();

  // Le prix pro n'est demandé que si un utilisateur est connecté
  const { data: claimsData } = await supabase.auth.getClaims();
  const estConnecte = Boolean(claimsData?.claims);

  const { data, error } = await supabase
    .from("cles_brevetees")
    .select(colonnesCatalogue(estConnecte))
    .order("marque_principale", { ascending: true });

  if (error) return <CatalogueIndisponible />;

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

  return <CatalogueClient cles={cles} />;
}

// Une panne ne doit pas laisser le client sans solution : réessayer, ou appeler.
function CatalogueIndisponible() {
  return (
    <main
      id="contenu"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8"
    >
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert aria-hidden="true" className="size-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-balance">
          Le catalogue n&apos;a pas pu être chargé
        </h1>
        <p className="mt-2 text-pretty text-muted-foreground">
          Réessayez dans un instant. Si le problème continue, appelez la
          boutique&nbsp;: nous vous renseignerons par téléphone.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LienBouton
            href={CHEMIN_CATALOGUE}
            size="lg"
            className="h-11 gap-2 px-5 has-data-[icon=inline-start]:pl-4"
          >
            <RotateCw aria-hidden="true" data-icon="inline-start" />
            Réessayer
          </LienBouton>
          <LienBouton
            href={`tel:${CONTACT_BOUTIQUE.telephone}`}
            variant="outline"
            size="lg"
            className="h-11 gap-2 px-5 tabular-nums has-data-[icon=inline-start]:pl-4"
          >
            <Phone aria-hidden="true" data-icon="inline-start" />
            {CONTACT_BOUTIQUE.telephoneAffiche}
          </LienBouton>
        </div>
      </div>
    </main>
  );
}
