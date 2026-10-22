"use client";

import { motion } from "motion/react";
import { CheckCircle2, XCircle } from "lucide-react";

type SuccesAffichageProps = {
  paiementReussi: boolean;
  email?: string;
};

export function SuccesAffichage({
  paiementReussi,
  email,
}: SuccesAffichageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center gap-4"
    >
      {paiementReussi ? (
        <>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 20,
              delay: 0.1,
            }}
            className="flex size-16 items-center justify-center rounded-full bg-primary/10"
          >
            <CheckCircle2 className="size-8 text-primary" aria-hidden="true" />
          </motion.div>
          <h1 className="text-2xl font-bold">Commande confirmée !</h1>
          <p className="text-muted-foreground">
            Merci pour votre commande. Un email de confirmation a été envoyé à{" "}
            <strong>{email}</strong>.
          </p>
        </>
      ) : (
        <>
          <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10">
            <XCircle className="size-8 text-destructive" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold">Paiement non confirmé</h1>
          <p className="text-muted-foreground">
            Le paiement n&apos;a pas pu être confirmé. Contactez-nous si le
            problème persiste.
          </p>
        </>
      )}
    </motion.div>
  );
}
