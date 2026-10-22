"use client";

import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type DevisSuccesAffichageProps = {
  montantDevis: number | null;
};

export function DevisSuccesAffichage({
  montantDevis,
}: DevisSuccesAffichageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center gap-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
        className="flex size-16 items-center justify-center rounded-full bg-primary/10"
      >
        <CheckCircle2 className="size-8 text-primary" aria-hidden="true" />
      </motion.div>
      <h1 className="text-2xl font-bold">Paiement confirmé !</h1>
      {montantDevis && (
        <p className="text-lg font-semibold text-primary">
          {montantDevis.toFixed(2)} € réglés avec succès
        </p>
      )}
      <p className="text-muted-foreground">
        Merci pour votre paiement. Nous reviendrons vers vous dès que votre clé
        sera prête.
      </p>
      <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
    </motion.div>
  );
}
