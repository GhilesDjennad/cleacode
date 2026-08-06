import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { DevisActions } from "@/components/devis/DevisActions";
import { CheckCircle2, XCircle, KeyRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
      {demande.statut === "nouvelle" && (
        <>
          <KeyRound className="size-12 text-muted-foreground" />
          <h1 className="text-2xl font-bold">
            Bonjour {demande.prenom}, votre demande est en cours de traitement
          </h1>
          <p className="text-muted-foreground">
            Nous vous enverrons un devis par email dès que possible.
          </p>
        </>
      )}

      {demande.statut === "devis_envoye" && demande.montant_devis && (
        <>
          <h1 className="text-2xl font-bold">Votre devis, {demande.prenom}</h1>
          <p className="text-4xl font-bold text-primary">
            {demande.montant_devis.toFixed(2)} €
          </p>
          <DevisActions demandeId={demande.id} />
        </>
      )}

      {demande.statut === "payee" && (
        <>
          <CheckCircle2 className="size-12 text-primary" />
          <h1 className="text-2xl font-bold">Ce devis a déjà été payé</h1>
          <p className="text-muted-foreground">
            Merci ! Nous reviendrons vers vous dès que votre clé sera prête.
          </p>
        </>
      )}

      {demande.statut === "prete" && (
        <>
          <CheckCircle2 className="size-12 text-primary" />
          <h1 className="text-2xl font-bold">Votre clé est prête !</h1>
          <p className="text-muted-foreground">
            Vous pouvez venir la récupérer en boutique.
          </p>
        </>
      )}

      {demande.statut === "refusee" && (
        <>
          <XCircle className="size-12 text-muted-foreground" />
          <h1 className="text-2xl font-bold">Devis décliné</h1>
          <p className="text-muted-foreground">
            Vous avez décliné ce devis. N&apos;hésitez pas à nous recontacter si
            vous changez d&apos;avis.
          </p>
          <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
        </>
      )}
    </main>
  );
}
