import Link from "next/link";
import { Button } from "@/components/ui/button";
import { KeyRound } from "lucide-react";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        {/* Texte */}
        <div className="flex flex-col gap-6 text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Reproduction de clés, serrurerie et télécommandes à Paris
          </h1>
          <p className="text-lg text-muted-foreground">
            Clés, serrures et télécommandes : une équipe réactive et
            expérimentée, avec un décodage sous 72h et des expéditions le jour
            même.
          </p>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Button render={<Link href="/#contact" />} size="lg">
              Nous contacter
            </Button>
            <Button
              render={<Link href="#services" />}
              variant="outline"
              size="lg"
            >
              Voir nos services
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Serrures agréées par les assurances · Réponse rapide garantie
          </p>
        </div>

        {/* Placeholder visuel */}
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5">
          <KeyRound className="size-32 text-primary/40" />
        </div>
      </div>
    </section>
  );
}
