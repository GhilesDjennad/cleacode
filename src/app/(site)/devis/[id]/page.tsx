import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SuiviDevis } from "@/components/devis/SuiviDevis";
import { gererErreurChargement } from "@/lib/chargement";
import { construireRecapitulatif } from "@/lib/devis/recapitulatif";
import { createAdminClient } from "@/lib/supabase/admin";

type PageProps = {
  params: Promise<{ id: string }>;
};

// Page privée : le lien reçu par email donne accès au devis, elle ne doit
// jamais apparaître dans un moteur de recherche.
export const metadata: Metadata = {
  title: "Votre devis",
  robots: { index: false, follow: false },
};

export default async function DevisPage({ params }: PageProps) {
  const { id } = await params;
  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .select(
      "id, prenom, nom, email, telephone, photo_face_path, photo_cote_path, created_at, devis_envoye_at, statut, montant_devis",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    gererErreurChargement(error, "page devis");
  }

  if (!demande) {
    notFound();
  }

  // Le récapitulatif (photos, coordonnées masquées) n'est utile que lorsque
  // le client doit décider de payer ou de refuser
  const recapitulatif =
    demande.statut === "devis_envoye"
      ? await construireRecapitulatif(demande)
      : null;

  // min-h : sur les étapes courtes, le pied de page ne remonte pas en
  // milieu d'écran
  return (
    <main
      id="contenu"
      className="mx-auto min-h-[65vh] w-full max-w-5xl px-4 pt-8 pb-16 sm:px-6 md:pt-12 md:pb-20 lg:px-8"
    >
      <SuiviDevis
        id={demande.id}
        prenom={demande.prenom}
        statut={demande.statut}
        montant={demande.montant_devis}
        demandeLe={demande.created_at}
        devisEnvoyeLe={demande.devis_envoye_at}
        recapitulatif={recapitulatif}
      />
    </main>
  );
}
