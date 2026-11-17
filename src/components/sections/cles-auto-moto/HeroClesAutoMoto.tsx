import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { LienBouton } from "@/components/commun/LienBouton";
import { Clock, KeyRound, Zap } from "lucide-react";

const pointsForts = [
  { icon: Clock, label: "Reproduction rapide" },
  { icon: Zap, label: "Avec ou sans puce" },
];

export function HeroClesAutoMoto() {
  return (
    <section
      aria-labelledby="cles-auto-moto-titre"
      className="relative isolate overflow-hidden bg-card"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          {/* Texte. Pas d'animation d'entrée : le serveur envoie ce contenu
              visible tout de suite, sans attendre le chargement du JavaScript. */}
          <div className="relative flex flex-col gap-5 text-center md:text-left">
            <KeyRound
              className="pointer-events-none absolute -top-10 right-0 -z-10 hidden size-56 text-primary/5 md:block"
              strokeWidth={1}
            />

            <Badge variant="secondary" className="mx-auto w-fit md:mx-0">
              Service auto & moto
            </Badge>
            <h1
              id="cles-auto-moto-titre"
              className="text-4xl font-bold tracking-tight sm:text-5xl"
            >
              <span className="text-primary">Clés</span> auto/moto
            </h1>
            <p className="text-lg text-pretty text-muted-foreground">
              Clés de voiture, moto ou scooter, avec ou sans puce électronique :
              faites reproduire votre clé rapidement.
            </p>

            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 md:justify-start md:gap-3">
              {pointsForts.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.label}
                    className="group/pastille flex items-center gap-1.5 rounded-full py-1.5 text-sm text-foreground transition-[background-color,translate] duration-200 motion-safe:hover:-translate-y-0.5 md:border md:border-primary/20 md:bg-primary/5 md:px-3 md:hover:bg-primary/10"
                  >
                    <span className="inline-flex transition-transform duration-200 motion-safe:group-hover/pastille:scale-115 motion-safe:group-hover/pastille:-rotate-10">
                      <Icon className="size-3.5 text-primary" />
                    </span>
                    {point.label}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col items-center gap-2 sm:items-start">
              <div className="hidden w-full sm:mx-auto sm:block sm:w-fit md:mx-0">
                <LienBouton
                  href="#comment-obtenir"
                  size="lg"
                  className="w-full cursor-pointer motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] sm:w-auto"
                >
                  Comment obtenir votre clé
                </LienBouton>
              </div>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Sans engagement · Devis gratuit
              </p>
            </div>
          </div>

          {/* Photos empilées */}
          <div className="relative mx-auto aspect-square w-full max-w-md md:max-w-sm">
            <div className="absolute top-0 left-0 z-0 aspect-4/5 w-[56%] rounded-2xl">
              <div className="relative h-full w-full p-1 transition-transform duration-300 motion-safe:hover:scale-108 motion-safe:hover:-rotate-2">
                <Image
                  src="/images/services/repro-cles-auto/repro-cles-auto1.png"
                  alt="Clé de voiture reproduite"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  quality={100}
                  priority
                  className="object-contain p-1 drop-shadow-lg"
                />
              </div>
            </div>
            <div className="absolute right-0 bottom-0 z-10 aspect-4/5 w-[56%] rounded-2xl">
              <div className="relative h-full w-full p-1 transition-transform duration-300 motion-safe:hover:scale-108 motion-safe:hover:rotate-2">
                <Image
                  src="/images/services/repro-cles-auto/repro-cles-auto2.png"
                  alt="Clé de moto reproduite"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  quality={100}
                  priority
                  className="object-contain p-1 drop-shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Indicateur de défilement : décoratif, masqué sur mobile */}
        <div aria-hidden="true" className="mt-10 hidden justify-center md:flex">
          <div className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-foreground/40 p-1.5">
            <div className="h-1.5 w-1 animate-scroll-dot rounded-full bg-foreground/80 motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
