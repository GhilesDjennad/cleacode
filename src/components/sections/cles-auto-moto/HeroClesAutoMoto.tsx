import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export function HeroClesAutoMoto() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
        {/* Texte */}
        <div className="flex flex-col gap-6 text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Reproduction de clés auto/moto
          </h1>
          <p className="text-lg text-muted-foreground">
            Clés de voiture, moto ou scooter, avec ou sans puce électronique :
            faites reproduire votre clé rapidement.
          </p>
          <div className="flex justify-center md:justify-start">
            <Button render={<Link href="/#contact" />} size="lg">
              Passer une commande
            </Button>
          </div>
        </div>

        {/* Photos empilées */}
        <div className="relative hidden aspect-square md:block">
          <div className="absolute left-0 top-0 aspect-4/5 w-2/3 rounded-2xl">
            <div className="relative h-full w-full p-6">
              <Image
                src="/images/services/repro-cles-auto/repro-cles-auto1.png"
                alt="Clé de voiture reproduite"
                fill
                className="object-contain p-6 drop-shadow-lg"
              />
            </div>
          </div>
          <div className="absolute bottom-0 right-0 aspect-4/5 w-2/3 rounded-2xl">
            <div className="relative h-full w-full p-6">
              <Image
                src="/images/services/repro-cles-auto/repro-cles-auto2.png"
                alt="Clé de moto reproduite"
                fill
                className="object-contain p-6 drop-shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
