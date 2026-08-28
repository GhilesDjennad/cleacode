"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { KeyRound } from "lucide-react";

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -12, scale: 1.15 },
};

export function CtaClesBrevetees() {
  return (
    <motion.div initial="rest" whileHover="hover" className="h-full">
      <Card className="h-full border-0 bg-primary text-primary-foreground">
        <CardContent className="flex h-full flex-col items-center justify-center gap-4 py-8 text-center">
          <motion.div
            variants={iconVariants}
            transition={{ duration: 0.2 }}
            className="flex size-16 items-center justify-center rounded-full bg-primary-foreground/10"
          >
            <KeyRound className="size-8" />
          </motion.div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Besoin de dupliquer une clé brevetée ?
          </h2>
          <p className="max-w-sm text-primary-foreground/90">
            Contactez-nous avec votre dossier complet pour une prise en charge
            rapide.
          </p>
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2 }}
          >
            <Button
              render={<Link href="/cles-brevetees/catalogue" />}
              variant="secondary"
              size="lg"
              className="cursor-pointer"
            >
              Passer une commande
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
