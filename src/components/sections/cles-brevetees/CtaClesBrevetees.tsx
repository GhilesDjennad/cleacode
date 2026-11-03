"use client";

import { motion } from "motion/react";
import { LienBouton } from "@/components/commun/LienBouton";
import { KeyRound } from "lucide-react";

export function CtaClesBrevetees() {
  return (
    <section className="relative isolate overflow-hidden bg-primary py-16 text-primary-foreground">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8"
      >
        <motion.div
          whileHover={{ rotate: -12, scale: 1.1 }}
          transition={{ duration: 0.2 }}
          className="flex size-16 items-center justify-center rounded-full bg-primary-foreground/10"
        >
          <KeyRound className="size-7" />
        </motion.div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Besoin de dupliquer une clé brevetée ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Contactez-nous avec votre dossier complet pour une prise en charge
          rapide.
        </p>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
        >
          <LienBouton
            href="/cles-brevetees/catalogue"
            variant="secondary"
            size="lg"
            className="cursor-pointer focus-visible:border-primary-foreground focus-visible:ring-primary-foreground"
          >
            Passer une commande
          </LienBouton>
        </motion.div>
      </motion.div>
    </section>
  );
}
