import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { DevisSuccesAffichage } from "@/components/devis/DevisSuccesAffichage";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DevisSuccesPage({ params }: PageProps) {
  const { id } = await params;
  const supabaseAdmin = createAdminClient();

  const { data: demande, error } = await supabaseAdmin
    .from("demandes_devis")
    .select("montant_devis")
    .eq("id", id)
    .single();

  if (error || !demande) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <DevisSuccesAffichage montantDevis={demande.montant_devis} />
    </main>
  );
}
