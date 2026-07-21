import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroClesBrevetees() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        {/* Texte */}
        <div className="flex flex-col gap-6 text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Clés brevetées
          </h1>
          <p className="text-lg text-muted-foreground">
            La duplication de vos clés protégées, en toute sécurité et dans le
            respect des règles de propriété.
          </p>
          <div className="flex justify-center md:justify-start">
            <Button
              render={<Link href="/cles-brevetees/catalogue" />}
              size="lg"
            >
              Passer une commande
            </Button>
          </div>
        </div>

        {/* Photos empilées (placeholder) */}
        <div className="relative hidden aspect-square md:block">
          <div className="absolute left-0 top-0 aspect-4/5 w-2/3 rounded-2xl bg-linear-to-br from-primary/20 to-primary/5" />
          <div className="absolute bottom-0 right-0 aspect-4/5 w-2/3 rounded-2xl bg-linear-to-br from-primary/15 to-primary/5 ring-4 ring-background" />
        </div>
      </div>
    </section>
  );
}
