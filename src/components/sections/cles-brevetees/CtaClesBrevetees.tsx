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
          <motion.span variants={iconVariants} transition={{ duration: 0.2 }}>
            <KeyRound className="size-10" />
          </motion.span>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Besoin de dupliquer une clé brevetée ?
          </h2>
          <p className="max-w-sm text-primary-foreground/90">
            Contactez-nous avec votre dossier complet pour une prise en charge
            rapide.
          </p>
          <motion.div
            className="rounded-md"
            animate={{
              boxShadow: [
                "0 0 0 0 rgba(255,255,255,0.5)",
                "0 0 0 12px rgba(255,255,255,0)",
                "0 0 0 0 rgba(255,255,255,0)",
              ],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut",
            }}
          >
            <Button
              render={<Link href="/cles-brevetees/catalogue" />}
              variant="secondary"
              size="lg"
            >
              Passer une commande
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
