"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BadgeCheck, KeyRound, Lock } from "lucide-react";

const pointsForts = [
  { icon: BadgeCheck, label: "Reproduction certifiée" },
  { icon: Lock, label: "Paiement sécurisé" },
];

const pastilleVariants = {
  rest: { y: 0 },
  hover: { y: -2 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -10, scale: 1.15 },
};

const marques = [
  { nom: "Bricard", logo: "/images/marques/bricard.png" },
  { nom: "Dom", logo: "/images/marques/dom.png" },
  { nom: "Abus", logo: "/images/marques/abus.png" },
  {
    nom: "Winkhaus / Zeiss Ikon",
    logo: "/images/marques/winkhaus-zeiss-ikon.png",
  },
  { nom: "Iseo City Cavers", logo: "/images/marques/iseo-city-cavers.png" },
  { nom: "Kaba", logo: "/images/marques/kaba.png" },
  { nom: "Deny Fontaine", logo: "/images/marques/deny-fontaine.png" },
  { nom: "Vachette", logo: "/images/marques/vachette.png" },
  { nom: "Mul-T-Lock", logo: "/images/marques/mul-t-lock.png" },
  { nom: "Dierre", logo: "/images/marques/dierre.png" },
  { nom: "Abloy", logo: "/images/marques/abloy.png" },
  { nom: "Cyc", logo: "/images/marques/cyc.png" },
  { nom: "Keso", logo: "/images/marques/keso.png" },
  { nom: "FTH Thirard", logo: "/images/marques/fth-thirard.png" },
  { nom: "Anker", logo: "/images/marques/anker.png" },
];

function MarquesTicker() {
  return (
    <div className="group relative overflow-hidden border-y bg-muted py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-muted to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-muted to-transparent" />
      <div className="flex w-max animate-marquee items-center gap-10 group-hover:[animation-play-state:paused]">
        {[...marques, ...marques].map((marque, index) => (
          <motion.div
            key={`${marque.nom}-${index}`}
            whileHover={{ scale: 1.15, y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
            className="relative h-8 w-28 shrink-0"
          >
            <Image
              src={marque.logo}
              alt={marque.nom}
              fill
              sizes="112px"
              className="object-contain"
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function HeroClesBrevetees() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          {/* Texte */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative flex flex-col gap-5 text-center md:text-left"
          >
            <KeyRound
              className="pointer-events-none absolute -top-10 right-0 -z-10 hidden size-56 text-primary/5 md:block"
              strokeWidth={1}
            />

            <Badge variant="secondary" className="mx-auto w-fit md:mx-0">
              Clés protégées
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="text-primary">Clés</span> brevetées
            </h1>
            <p className="text-lg text-muted-foreground">
              La duplication de vos clés protégées, en toute sécurité et dans le
              respect des règles de propriété.
            </p>

            <div className="flex flex-wrap justify-center gap-3 md:justify-start">
              {pointsForts.map((point) => {
                const Icon = point.icon;
                return (
                  <motion.div
                    key={point.label}
                    initial="rest"
                    whileHover="hover"
                    variants={pastilleVariants}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-1.5 rounded-full border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted-foreground hover:text-background"
                  >
                    <motion.span
                      variants={iconVariants}
                      className="inline-flex"
                    >
                      <Icon className="size-3.5" />
                    </motion.span>
                    {point.label}
                  </motion.div>
                );
              })}
            </div>

            <div className="flex flex-col items-center gap-2 sm:items-start">
              <motion.div
                className="hidden w-full sm:mx-auto sm:block sm:w-fit md:mx-0"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  render={<Link href="/cles-brevetees/catalogue" />}
                  size="lg"
                  className="w-full cursor-pointer sm:w-auto"
                >
                  Voir le catalogue
                </Button>
              </motion.div>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Sans engagement · Devis gratuit
              </p>
            </div>
          </motion.div>

          {/* Photos empilées */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative mx-auto aspect-square w-full max-w-lg md:max-w-sm"
          >
            <div className="absolute left-0 top-0 z-0 aspect-3/5 w-[56%] rounded-2xl">
              <motion.div
                whileHover={{ scale: 1.08, rotate: -2 }}
                transition={{ duration: 0.3 }}
                className="relative h-full w-full p-1"
              >
                <Image
                  src="/images/services/cles-brevetees/cle-vachette.png"
                  alt="Clé Vachette Radialis reproduite"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  quality={100}
                  priority
                  className="object-contain p-1 drop-shadow-lg"
                />
              </motion.div>
            </div>
            <div className="absolute bottom-0 right-0 z-10 aspect-3/5 w-[56%] rounded-2xl">
              <motion.div
                whileHover={{ scale: 1.08, rotate: 2 }}
                transition={{ duration: 0.3 }}
                className="relative h-full w-full p-1"
              >
                <Image
                  src="/images/services/cles-brevetees/cle-heracles.png"
                  alt="Clé Héraclès IX SR reproduite"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  quality={100}
                  priority
                  className="object-contain p-1 drop-shadow-lg"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      <MarquesTicker />

      {/* Indicateur de scroll - noir, sur fond blanc, masqué sur mobile */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mx-auto hidden max-w-6xl justify-center px-4 py-8 sm:px-6 md:flex lg:px-8"
      >
        <div className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-foreground/40 p-1.5">
          <div className="h-1.5 w-1 animate-scroll-dot rounded-full bg-foreground/80" />
        </div>
      </motion.div>
    </section>
  );
}
