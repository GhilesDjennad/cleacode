import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ConfirmationPaiement } from "@/components/devis/ConfirmationPaiement";
import { gererErreurChargement } from "@/lib/chargement";
import { createAdminClient } from "@/lib/supabase/admin";

type PageProps = {
  params: Promise<{ id: string }>;
};

// Page privée : le lien reçu par email donne accès au devis, elle ne doit
// jamais apparaître dans un moteur de recherche.
export const metadata: Metadata = {
  title: "Paiement de votre devis",
  robots: { index: false, follow: false },
};

// Stripe ramène le client ici après le paiement. Le statut passe à « payee »
// quand le webhook de Stripe arrive, parfois quelques secondes après lui :
// en attendant, la page affiche « Nous confirmons votre paiement ».
export default async function DevisSuccesPage({ params }: PageProps) {
  const { id } = await params;
  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .select("id, prenom, statut, montant_devis, created_at, devis_envoye_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    gererErreurChargement(error, "page succes devis");
  }

  if (!demande) {
    notFound();
  }

  // Visite plus tardive (clé prête, devis clos, remboursé…) : la page de
  // suivi affiche le bon état.
  if (demande.statut !== "payee" && demande.statut !== "devis_envoye") {
    redirect(`/devis/${demande.id}`);
  }

  // min-h : le pied de page ne remonte pas en milieu d'écran
  return (
    <main
      id="contenu"
      className="mx-auto min-h-[65vh] w-full max-w-5xl px-4 pt-8 pb-16 sm:px-6 md:pt-12 md:pb-20 lg:px-8"
    >
      <ConfirmationPaiement
        id={demande.id}
        prenom={demande.prenom}
        statut={demande.statut}
        montant={demande.montant_devis}
        demandeLe={demande.created_at}
        devisEnvoyeLe={demande.devis_envoye_at}
      />
    </main>
  );
}
