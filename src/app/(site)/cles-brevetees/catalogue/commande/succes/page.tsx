import { stripe } from "@/lib/stripe";
import { CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ViderPanierApresSucces } from "@/components/catalogue/ViderPanierApresSucces";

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
        <Button
          render={<Link href="/cles-brevetees/catalogue" />}
          className="mt-4"
        >
          Retour au catalogue
        </Button>
      </main>
    );
  }

  const session = await stripe.checkout.sessions.retrieve(session_id);
  const paiementReussi = session.payment_status === "paid";

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      {paiementReussi ? (
        <>
          <ViderPanierApresSucces />
          <CheckCircle2 className="size-14 text-green-600" />
          <h1 className="text-2xl font-bold">Commande confirmée !</h1>
          <p className="text-muted-foreground">
            Merci pour votre commande. Un email de confirmation a été envoyé à{" "}
            <strong>{session.customer_details?.email}</strong>.
          </p>
        </>
      ) : (
        <>
          <XCircle className="size-14 text-destructive" />
          <h1 className="text-2xl font-bold">Paiement non confirmé</h1>
          <p className="text-muted-foreground">
            Le paiement n&apos;a pas pu être confirmé. Contactez-nous si le
            problème persiste.
          </p>
        </>
      )}
      <Button render={<Link href="/" />} className="mt-4">
        Retour à l&apos;accueil
      </Button>
    </main>
  );
}
