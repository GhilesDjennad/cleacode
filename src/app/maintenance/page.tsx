"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Construction } from "lucide-react";

export default function MaintenancePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden px-4 text-center">
      {/* Bandes "chantier" animées */}
      <div className="animate-glissement absolute inset-x-0 top-0 h-3 bg-[repeating-linear-gradient(135deg,#f97316_0_20px,#1a1a1a_20px_40px)] bg-[length:56px_100%]" />
      <div className="animate-glissement absolute inset-x-0 bottom-0 h-3 bg-[repeating-linear-gradient(135deg,#f97316_0_20px,#1a1a1a_20px_40px)] bg-[length:56px_100%]" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Image
          src="/images/logo_cleacode_no_background.svg"
          alt="Cleacode"
          width={280}
          height={62}
          priority
        />
      </motion.div>

      <motion.div
        animate={{ rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
        className="flex size-20 items-center justify-center rounded-full bg-primary/10"
      >
        <Construction className="size-10 text-primary" aria-hidden="true" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="flex flex-col gap-3"
      >
        <h1 className="text-2xl font-bold sm:text-3xl">Site en maintenance</h1>
        <p className="max-w-md text-muted-foreground">
          Nous effectuons actuellement une mise à jour du site. Nous serons de
          retour très prochainement.
        </p>
        <p className="text-sm text-muted-foreground">
          Pour toute urgence, contactez-nous au 01 47 00 30 18.
        </p>
      </motion.div>
    </main>
  );
}
