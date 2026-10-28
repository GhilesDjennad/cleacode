"use client";

import { motion } from "motion/react";
import { CheckCircle2, XCircle, KeyRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DevisActions } from "@/components/devis/DevisActions";
import { RecapitulatifDemande } from "@/components/devis/RecapitulatifDemande";
import type { RecapitulatifDevis } from "@/lib/devis/recapitulatif";

type DevisStatutAffichageProps = {
  id: string;
  prenom: string;
  statut: string;
  montantDevis: number | null;
  recapitulatif: RecapitulatifDevis | null;
};

export function DevisStatutAffichage({
  id,
  prenom,
  statut,
  montantDevis,
  recapitulatif,
}: DevisStatutAffichageProps) {
  if (statut === "nouvelle") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
          <KeyRound className="size-8 text-primary" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold">
          Bonjour {prenom}, votre demande est en cours de traitement
        </h1>
        <p className="text-muted-foreground">
          Nous vous enverrons un devis par email dès que possible.
        </p>
      </motion.div>
    );
  }

  if (statut === "devis_envoye" && montantDevis) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-4"
      >
        <h1 className="text-2xl font-bold">Votre devis, {prenom}</h1>
        {recapitulatif && (
          <RecapitulatifDemande recapitulatif={recapitulatif} />
        )}
        <p className="text-4xl font-bold text-primary">
          {montantDevis.toFixed(2)} €
        </p>
        <DevisActions demandeId={id} />
      </motion.div>
    );
  }

  if (statut === "payee") {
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
        <h1 className="text-2xl font-bold">Ce devis a déjà été payé</h1>
        <p className="text-muted-foreground">
          Merci ! Nous reviendrons vers vous dès que votre clé sera prête.
        </p>
      </motion.div>
    );
  }

  if (statut === "prete") {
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
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 20,
            delay: 0.1,
          }}
          className="flex size-16 items-center justify-center rounded-full bg-primary/10"
        >
          <CheckCircle2 className="size-8 text-primary" />
        </motion.div>
        <h1 className="text-2xl font-bold">Votre clé est prête !</h1>
        <p className="text-muted-foreground">
          Vous pouvez venir la récupérer en boutique.
        </p>
      </motion.div>
    );
  }

  if (statut === "refusee") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
          <XCircle
            className="size-8 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <h1 className="text-2xl font-bold">Devis décliné</h1>
        <p className="text-muted-foreground">
          Vous avez décliné ce devis. N&apos;hésitez pas à nous recontacter si
          vous changez d&apos;avis.
        </p>
        <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
      </motion.div>
    );
  }

  return null;
}
