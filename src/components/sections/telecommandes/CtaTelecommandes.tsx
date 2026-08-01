import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Radio } from "lucide-react";

export function CtaTelecommandes() {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <Radio className="size-10" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin d&apos;une télécommande ou d&apos;un badge supplémentaire ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Apportez-nous votre télécommande ou votre badge, nous nous chargeons
          de la reproduction.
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
