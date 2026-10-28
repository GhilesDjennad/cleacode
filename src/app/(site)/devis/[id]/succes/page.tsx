import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { DevisSuccesAffichage } from "@/components/devis/DevisSuccesAffichage";
import { gererErreurChargement } from "@/lib/chargement";

type PageProps = {
  params: Promise<{ id: string }>;
};

// Page privée : le lien reçu par email donne accès au devis, elle ne doit
// jamais apparaître dans un moteur de recherche.
export const metadata: Metadata = {
  title: "Paiement du devis",
  robots: { index: false, follow: false },
};

export default async function DevisSuccesPage({ params }: PageProps) {
  const { id } = await params;
  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .select("montant_devis")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    gererErreurChargement(error, "page succes devis");
  }

  if (!demande) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <DevisSuccesAffichage montantDevis={demande.montant_devis} />
    </main>
  );
}
