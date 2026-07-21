import { Cpu } from "lucide-react";

export function ArgumentTechniqueClesAutoMoto() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
        <Cpu className="size-10 text-primary" />
        <h2 className="text-2xl font-bold sm:text-3xl">
          Un savoir-faire adapté aux clés récentes
        </h2>
        <p className="text-muted-foreground">
          Les véhicules modernes utilisent des clés équipées de puces
          électroniques anti-démarrage. Cleacode dispose du matériel et de
          l&apos;expertise nécessaires pour reproduire et programmer ces clés, y
          compris sur les modèles les plus récents.
        </p>
      </div>
    </section>
  );
}
