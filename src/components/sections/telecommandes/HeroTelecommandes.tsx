import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroTelecommandes() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        {/* Texte */}
        <div className="flex flex-col gap-6 text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Reproduction de télécommandes et badges
          </h1>
          <p className="text-lg text-muted-foreground">
            Portails, portes de garage, barrières, volets roulants et badges
            d&apos;accès : faites reproduire votre télécommande ou votre badge
            rapidement, et gardez toujours un double sous la main.
          </p>
          <div className="flex justify-center md:justify-start">
            <Button render={<Link href="/#contact" />} size="lg">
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
