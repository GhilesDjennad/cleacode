import { BadgeCheck } from "lucide-react";

export function ConformitePlaques() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <BadgeCheck className="size-10 text-primary" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Des plaques conformes à la réglementation
        </h2>
        <p className="text-muted-foreground">
          Toutes nos plaques respectent les normes du système
          d&apos;immatriculation des véhicules (SIV) : format, police et
          dimensions réglementaires, pour une conformité garantie lors de vos
          contrôles.
        </p>
      </div>
    </section>
  );
}
