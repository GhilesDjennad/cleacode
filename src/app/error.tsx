"use client";

import Image from "next/image";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LienBouton } from "@/components/commun/LienBouton";

// Next 16.2 fournit `unstable_retry` : il relance le chargement de la page
// (contrairement à `reset`, qui ne rejoue pas les composants serveur).
type ErreurPageProps = {
  unstable_retry: () => void;
};

export default function ErreurPage({ unstable_retry }: ErreurPageProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 py-16 text-center">
      <Image
        src="/images/logo_cleacode_no_background.svg"
        alt="Cleacode"
        width={200}
        height={44}
        className="h-auto w-40"
        priority
      />

      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlert className="size-6" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">
          Une erreur est survenue
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Un problème est survenu de notre côté. Vous pouvez réessayer ou
          revenir à l&apos;accueil. Si le problème persiste, contactez-nous.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button className="cursor-pointer" onClick={() => unstable_retry()}>
          Réessayer
        </Button>
        <LienBouton href="/" variant="outline">
          Retour à l&apos;accueil
        </LienBouton>
      </div>
    </main>
  );
}
