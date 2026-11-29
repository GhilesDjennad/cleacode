import type { Metadata } from "next";
import { CommandeClient } from "@/components/commande/CommandeClient";

// Étape de paiement : rien à trouver dans un moteur de recherche
export const metadata: Metadata = {
  title: "Finaliser ma commande",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ annule?: string | string[] }>;
};

// Stripe ramène ici avec ?annule=1 quand le client abandonne le paiement.
// Lu côté serveur : pas de useSearchParams, donc pas de <Suspense>.
export default async function CommandePage({ searchParams }: PageProps) {
  const { annule } = await searchParams;

  return (
    <main
      id="contenu"
      className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 md:pt-12 md:pb-20 lg:px-8"
    >
      <CommandeClient paiementAnnule={annule === "1"} />
    </main>
  );
}
