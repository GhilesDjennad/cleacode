"use client";

import { Car, IdCard, KeyRound, Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState } from "react";
import { motion } from "motion/react";

const elementsAApporter = [
  { icon: Car, label: "Votre véhicule" },
  { icon: IdCard, label: "La carte grise" },
  { icon: KeyRound, label: "Toutes les clés du véhicule en état de marche" },
];

const cercleVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.1 },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -12, scale: 1.15 },
};

export function CommentObtenirClesAutoMoto() {
  const [tooltipHorairesOuvert, setTooltipHorairesOuvert] = useState(false);
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Comment obtenir votre clé
        </h2>

        <p className="max-w-xl text-primary-foreground/90">
          Rendez-vous directement en boutique, aux{" "}
          <Tooltip
            open={tooltipHorairesOuvert}
            onOpenChange={setTooltipHorairesOuvert}
          >
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className="underline decoration-dotted underline-offset-4"
                  onClick={() => setTooltipHorairesOuvert((o) => !o)}
                />
              }
            >
              horaires habituels d&apos;ouverture
            </TooltipTrigger>
            <TooltipContent>Du Lundi au Vendredi · 8h - 18h</TooltipContent>
          </Tooltip>
          , avec ces éléments pour un devis et une reproduction rapide.
        </p>

        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          {elementsAApporter.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex flex-col items-center gap-3"
              >
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cercleVariants}
                  transition={{ duration: 0.2 }}
                  className="flex size-14 items-center justify-center rounded-full bg-primary-foreground/10"
                >
                  <motion.span variants={iconVariants} className="inline-flex">
                    <Icon className="size-6" />
                  </motion.span>
                </motion.div>
                <p className="text-sm font-medium">{item.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Info technique, secondaire */}
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-primary-foreground/10 p-4 text-left">
          <Info className="mt-0.5 size-4 shrink-0 text-primary-foreground/70" />
          <p className="text-xs text-primary-foreground/70">
            Les véhicules modernes utilisent des clés équipées de puces
            électroniques anti-démarrage. Cleacode dispose du matériel et de
            l&apos;expertise nécessaires pour reproduire et programmer ces clés,
            y compris sur les modèles les plus récents.
          </p>
        </div>
      </div>
    </section>
  );
}
