"use client";

import { motion } from "motion/react";
import { Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type EnConstructionProps = {
  titre?: string;
};

export function EnConstruction({ titre = "Cette page" }: EnConstructionProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <motion.div
        animate={{ rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
        className="flex size-14 items-center justify-center rounded-full bg-orange-500/10"
      >
        <Construction className="size-7 text-orange-500" />
      </motion.div>
      <h1 className="text-2xl font-bold">Bientôt disponible</h1>
      <p className="text-muted-foreground">
        {titre} est en cours de développement. Reviens bientôt, ou contacte-nous
        directement en attendant.
      </p>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Button className="cursor-pointer" render={<Link href="/#contact" />}>
          Nous contacter
        </Button>
      </motion.div>
    </div>
  );
}
