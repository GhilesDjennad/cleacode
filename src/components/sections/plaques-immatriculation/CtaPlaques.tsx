import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IdCard } from "lucide-react";

export function CtaPlaques() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <IdCard className="size-10" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin d&apos;une nouvelle plaque ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Contactez-nous pour la fabrication et la pose de votre plaque
          d&apos;immatriculation.
        </p>
        <Button
          render={<Link href="/commande" />}
          variant="secondary"
          size="lg"
        >
          Passer une commande
        </Button>
      </div>
    </section>
  );
}
