import Link from "next/link";
import { Button } from "@/components/ui/button";
import { KeyRound } from "lucide-react";

export function CtaClesBrevetees() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <KeyRound className="size-10" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin de dupliquer une clé brevetée ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Contactez-nous avec votre dossier complet pour une prise en charge
          rapide.
        </p>
        <Button
          render={<Link href="/cles-brevetees/catalogue" />}
          variant="secondary"
          size="lg"
        >
          Passer une commande
        </Button>
      </div>
    </section>
  );
}
