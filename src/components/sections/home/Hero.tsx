"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";

function calculerStatutOuverture() {
  const maintenant = new Date();
  const jour = maintenant.getDay(); // 0 = dimanche, 1 = lundi, ...
  const heure = maintenant.getHours();
  const estJourOuvre = jour >= 1 && jour <= 5;
  const estHeureOuverte = heure >= 8 && heure < 18;
  return estJourOuvre && estHeureOuverte;
}

const pointsForts = [
  { icon: Clock, label: "Intervention rapide" },
  { icon: ShieldCheck, label: "Confiance & sécurité" },
];

const pastilleVariants = {
  rest: { y: 0 },
  hover: { y: -2 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -10, scale: 1.15 },
};

export function Hero() {
  const [ouvert, setOuvert] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'heure système au chargement, nécessaire pour synchroniser l'état React avec l'horloge du visiteur sans erreur d'hydratation SSR/client
    setOuvert(calculerStatutOuverture());
  }, []);

  return (
    <section className="relative flex min-h-[85vh] items-center overflow-hidden">
      {/* Vidéo de fond */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="/videos/hero-atelier.mp4"
        poster="/videos/hero-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
      />

      {/* Panneau de texte, tiers gauche */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute left-4 right-4 top-1/2 z-10 -translate-y-1/2 sm:left-8 sm:right-auto sm:w-full sm:max-w-sm lg:left-16 lg:max-w-lg"
      >
        <div className="flex flex-col gap-4 rounded-2xl bg-foreground/85 p-6 backdrop-blur-sm sm:p-8">
          {" "}
          {ouvert !== null && (
            <p className="w-fit rounded bg-black/25 px-2 py-1 text-xs font-semibold uppercase tracking-widest">
              <span className={ouvert ? "text-green-400" : "text-red-400"}>
                {ouvert ? "Ouvert" : "Fermé"}
              </span>
              <span className="text-white/60"> : Lun-Ven, 8h à 18h</span>
            </p>
          )}
          <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
            Clés brevetées, clés auto/moto, télécommandes et badges
          </h1>
          <p className="text-base text-white/70 sm:text-lg lg:text-xl">
            À votre service, avec soin et sans détour.
          </p>
          <div className="flex flex-wrap gap-2">
            {pointsForts.map((point) => {
              const Icon = point.icon;
              return (
                <motion.div
                  key={point.label}
                  initial="rest"
                  whileHover="hover"
                  variants={pastilleVariants}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-white/90 transition-colors duration-200 hover:bg-white/20"
                >
                  <motion.span variants={iconVariants} className="inline-flex">
                    <Icon className="size-3.5" />
                  </motion.span>
                  {point.label}
                </motion.div>
              );
            })}
          </div>
          <motion.div
            className="mt-1 w-fit"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2 }}
          >
            <Button
              render={<Link href="#services" />}
              variant="secondary"
              size="lg"
              className="cursor-pointer focus-visible:border-primary-foreground focus-visible:ring-primary-foreground"
            >
              Découvrir nos services
              <ArrowRight className="size-4" />
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Indicateur de scroll — icône souris, discrète */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-white/70 p-1.5">
          <div className="h-1.5 w-1 animate-scroll-dot rounded-full bg-white/90" />
        </div>
      </div>
    </section>
  );
}
