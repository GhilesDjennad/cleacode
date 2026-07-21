import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wrench } from "lucide-react";

export function CtaSerrurerie() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <Wrench className="size-10" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin d&apos;une intervention ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Contactez-nous dès maintenant pour une intervention rapide, un devis
          ou une prise de rendez-vous.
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
