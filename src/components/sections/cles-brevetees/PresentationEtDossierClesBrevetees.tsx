"use client";

import { motion } from "motion/react";
import { CheckCircle2, CreditCard, FileText, ShieldCheck } from "lucide-react";

const documents = [
  "Une pièce d'identité",
  "Une attestation de domicile de moins de 3 mois",
  "Une attestation sur l'honneur complétée et signée",
];

export function PresentationEtDossierClesBrevetees() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <ShieldCheck className="size-6 text-primary" />
        </div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Qu&apos;est-ce qu&apos;une clé brevetée ?
        </h2>
        <p className="text-muted-foreground">
          Une clé brevetée est une clé protégée, dont la reproduction est
          strictement encadrée. Pour la dupliquer, la présentation de votre
          carte de propriété est normalement exigée - une mesure de sécurité qui
          garantit que seul le propriétaire légitime peut faire reproduire sa
          clé.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative mt-12 grid gap-6 sm:grid-cols-2"
      >
        {/* Repère "OU" entre les deux chemins, desktop uniquement */}
        <div className="absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 sm:block">
          <span className="flex size-10 items-center justify-center rounded-full border bg-background text-xs font-semibold text-muted-foreground shadow-sm">
            OU
          </span>
        </div>

        {/* Chemin 1 : avec la carte */}
        <div className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <CreditCard className="size-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">
            Vous avez votre carte de propriété
          </h3>
          <p className="text-sm text-muted-foreground">
            C&apos;est le document de référence : présentez-la et votre clé est
            prise en charge immédiatement, sans démarche supplémentaire.
          </p>
        </div>

        {/* Séparateur "OU", mobile uniquement */}
        <div className="flex items-center gap-3 sm:hidden">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-semibold text-muted-foreground">
            OU
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Chemin 2 : dossier alternatif */}
        <div className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <FileText className="size-5 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">Vous ne l&apos;avez pas ?</h3>
          <p className="text-sm text-muted-foreground">
            Un dossier alternatif est accepté avec les documents suivants :
          </p>
          <ul className="mt-1 flex flex-col gap-2">
            {documents.map((doc) => (
              <li key={doc} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}
