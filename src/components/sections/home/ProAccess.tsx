"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Lock } from "lucide-react";

export function ProAccess() {
  return (
    <section className="relative isolate overflow-hidden bg-primary py-16 text-primary-foreground">
      <div className="pointer-events-none absolute -left-20 -top-20 -z-10 size-72 rounded-full bg-primary-foreground/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 -z-10 size-72 rounded-full bg-primary-foreground/10 blur-3xl" />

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
          <Lock className="size-7" />
        </motion.div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Vous êtes un professionnel ?
        </h2>
        <p className="max-w-2xl text-primary-foreground/90">
          Cleacode intervient en toute transparence avec ses partenaires
          professionnels. Contactez-nous au préalable afin d&apos;obtenir votre
          mot de passe d&apos;accès.
        </p>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            render={<Link href="/acces-pro/login" />}
            variant="secondary"
            size="lg"
            className="cursor-pointer focus-visible:border-primary-foreground focus-visible:ring-primary-foreground"
          >
            Accéder à l&apos;espace pro
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
