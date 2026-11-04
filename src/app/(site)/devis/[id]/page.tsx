import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { DevisStatutAffichage } from "@/components/devis/DevisStatutAffichage";
import { construireRecapitulatif } from "@/lib/devis/recapitulatif";
import { gererErreurChargement } from "@/lib/chargement";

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

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-4xl flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <DevisStatutAffichage
        id={demande.id}
        prenom={demande.prenom}
        statut={demande.statut}
        montantDevis={demande.montant_devis}
        recapitulatif={recapitulatif}
      />
    </main>
  );
}
