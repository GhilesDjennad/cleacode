import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Car, Motorbike } from "lucide-react";

export function CtaClesAutoMoto() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Car className="size-8" />
          <div className="h-6 w-px bg-primary-foreground/30" />
          <Motorbike className="size-8" />
        </div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin d&apos;une clé auto ou moto ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Apportez-nous votre clé ou votre carte grise pour un devis rapide.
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
