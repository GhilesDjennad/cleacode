"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { LienBouton } from "@/components/commun/LienBouton";
import { StatutOuverture } from "@/components/layout/StatutOuverture";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";
import { ArrowRight, Clock, Phone, ShieldCheck } from "lucide-react";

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
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const mouvementReduit = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    // Lecture automatique seulement si le visiteur n'a pas demandé de réduire les animations
    if (!mouvementReduit.matches) {
      video.play().catch(() => undefined);
    }
    // Si le réglage change pendant la visite, on coupe la vidéo
    const surChangement = (e: MediaQueryListEvent) => {
      if (e.matches) video.pause();
    };
    mouvementReduit.addEventListener("change", surChangement);
    return () => {
      mouvementReduit.removeEventListener("change", surChangement);
    };
  }, []);

  return (
    <section className="overflow-hidden bg-background">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 lg:px-16 lg:py-16 xl:grid-cols-[minmax(0,1fr)_28rem]">
        {/* Texte et infos. Pas d'animation d'entrée : le serveur envoie ce texte
            visible tout de suite, sans attendre le chargement du JavaScript. */}
        <div className="flex flex-col gap-5">
          {/* Place réservée : le badge n'existe que côté navigateur, sans ça le
              titre descendrait au moment où il apparaît. */}
          <div className="min-h-7">
            <StatutOuverture variante="clair" />
          </div>
          <h1 className="text-3xl font-bold leading-tight text-balance text-foreground sm:text-4xl lg:text-5xl">
            <span className="text-primary">Clés brevetées</span>, clés
            auto/moto, télécommandes et badges
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg lg:text-xl">
            À votre service, avec soin et sans détour.
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <motion.div
              className="flex-1 sm:flex-none"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
            >
              <LienBouton
                href="#services"
                size="lg"
                className="w-full sm:w-auto"
              >
                Découvrir nos services
                <ArrowRight className="size-4" />
              </LienBouton>
            </motion.div>
            {/* Mobile seulement : un lien tel: ne sert à rien sur ordinateur */}
            <motion.div
              className="md:hidden"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
            >
              <LienBouton
                href={`tel:${CONTACT_BOUTIQUE.telephone.replace(/[^\d+]/g, "")}`}
                variant="outline"
                size="lg"
              >
                <Phone className="size-4" />
                Appeler
              </LienBouton>
            </motion.div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 md:gap-2">
            {pointsForts.map((point) => {
              const Icon = point.icon;
              return (
                <motion.div
                  key={point.label}
                  initial="rest"
                  whileHover="hover"
                  variants={pastilleVariants}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-1.5 rounded-full py-1.5 text-sm text-foreground transition-colors duration-200 md:border md:border-primary/20 md:bg-primary/5 md:px-3 md:hover:bg-primary/10"
                >
                  <motion.span variants={iconVariants} className="inline-flex">
                    <Icon className="size-3.5 text-primary" />
                  </motion.span>
                  {point.label}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Vidéo dans une carte au format 4:5 */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-lg lg:max-w-none">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src="/videos/hero-atelier.mp4"
            poster="/videos/hero-poster.png"
            muted
            loop
            playsInline
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
