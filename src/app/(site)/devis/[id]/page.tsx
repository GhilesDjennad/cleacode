import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { DevisStatutAffichage } from "@/components/devis/DevisStatutAffichage";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DevisPage({ params }: PageProps) {
  const { id } = await params;
  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .select("id, prenom, statut, montant_devis")
    .eq("id", id)
    .single();

  if (error || !demande) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <DevisStatutAffichage
        id={demande.id}
        prenom={demande.prenom}
        statut={demande.statut}
        montantDevis={demande.montant_devis}
      />
    </main>
  );
}
