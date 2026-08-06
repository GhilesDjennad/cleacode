import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DevisSuccesPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <CheckCircle2 className="size-12 text-primary" />
      <h1 className="text-2xl font-bold">Paiement confirmé !</h1>
      <p className="text-muted-foreground">
        Merci pour votre paiement. Nous reviendrons vers vous dès que votre clé
        sera prête.
      </p>
      <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
    </main>
  );
}
