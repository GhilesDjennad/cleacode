"use client";

import { motion } from "motion/react";
import {
  CheckCircle2,
  XCircle,
  KeyRound,
  ShieldCheck,
  Undo2,
} from "lucide-react";
import { LienBouton } from "@/components/commun/LienBouton";
import { ContactBoutique } from "@/components/devis/ContactBoutique";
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
        className="flex max-w-md flex-col items-center gap-4"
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
    // Deux colonnes sur grand écran quand le récapitulatif existe
    const classesCadre = recapitulatif
      ? "grid w-full max-w-md gap-4 md:max-w-4xl md:grid-cols-2"
      : "grid w-full max-w-md gap-4";
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={classesCadre}
      >
        <h1 className="col-span-full text-center text-2xl font-bold">
          Votre devis, {prenom}
        </h1>
        {recapitulatif && (
          <RecapitulatifDemande recapitulatif={recapitulatif} />
        )}
        <section
          aria-labelledby="titre-montant"
          className="flex w-full flex-col items-center gap-3 rounded-xl border bg-card p-4"
        >
          <h2
            id="titre-montant"
            className="text-sm font-semibold text-muted-foreground"
          >
            Montant du devis
          </h2>
          <p className="text-4xl font-bold text-primary">
            {montantDevis.toFixed(2)} €
          </p>
          {recapitulatif && (
            <p className="text-xs text-muted-foreground">
              {recapitulatif.dateDevis &&
                `Devis établi le ${recapitulatif.dateDevis} · `}
              Valable {recapitulatif.validiteJours} jours
            </p>
          )}
          <DevisActions demandeId={id} />
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Paiement par carte, sécurisé par Stripe.
          </p>
          <div className="w-full border-t pt-3">
            <ContactBoutique question="Une question avant de payer ?" />
          </div>
        </section>
      </motion.div>
    );
  }

  if (statut === "payee") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex max-w-md flex-col items-center gap-4"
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
        className="flex max-w-md flex-col items-center gap-4"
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
        className="flex max-w-md flex-col items-center gap-4"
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
        <LienBouton href="/">Retour à l&apos;accueil</LienBouton>
      </motion.div>
    );
  }

  if (statut === "remboursee") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex max-w-md flex-col items-center gap-4"
      >
        <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
          <Undo2 className="size-8 text-muted-foreground" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold">Devis remboursé</h1>
        <p className="text-muted-foreground">
          Le remboursement de ce devis a été effectué. Selon votre banque, il
          peut mettre quelques jours à apparaître sur votre relevé.
        </p>
        <ContactBoutique question="Une question ?" />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex max-w-md flex-col items-center gap-4"
    >
      <h1 className="text-2xl font-bold">Ce devis n&apos;est pas disponible</h1>
      <p className="text-muted-foreground">
        Nous ne parvenons pas à afficher ce devis pour le moment.
      </p>
      <ContactBoutique question="Pour en savoir plus, contactez-nous :" />
    </motion.div>
  );
}
