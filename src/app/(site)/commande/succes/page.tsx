import { stripe } from "@/lib/stripe";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ViderPanierApresSucces } from "@/components/catalogue/ViderPanierApresSucces";
import { SuccesAffichage } from "@/components/catalogue/SuccesAffichage";

type PageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function SuccesPage({ searchParams }: PageProps) {
  const { session_id } = await searchParams;

  if (!session_id) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-muted-foreground">
          Aucune session de paiement trouvée.
        </p>
        <Link href="/" className={buttonVariants({ className: "mt-4" })}>
          Retour à l&apos;accueil
        </Link>
      </main>
    );
  }

  const session = await stripe.checkout.sessions.retrieve(session_id);
  const paiementReussi = session.payment_status === "paid";

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      {paiementReussi && <ViderPanierApresSucces />}
      <SuccesAffichage
        paiementReussi={paiementReussi}
        email={session.customer_details?.email ?? undefined}
      />
      <Link href="/" className={buttonVariants({ className: "mt-4" })}>
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
