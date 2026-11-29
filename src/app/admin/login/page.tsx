import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import {
  IconeEtat,
  classesIntro,
  classesTitre,
} from "@/components/acces-pro/BlocsAccesPro";
import { FormulaireConnexionAdmin } from "@/components/auth/FormulaireConnexionAdmin";
import { LogoAuth } from "@/components/auth/LogoAuth";

// L'entrée de l'administration n'a rien à faire dans un moteur de recherche
export const metadata: Metadata = {
  title: "Connexion à l'administration",
  robots: { index: false, follow: false },
};

// Page d'outil, sans l'en-tête du site : le logo ramène à l'accueil.
// Sur mobile, la carte devient une bande d'un bord à l'autre, pour laisser
// au widget anti-robot (300 px) la place de tenir.
export default function ConnexionAdminPage() {
  return (
    <main
      id="contenu"
      className="flex min-h-svh flex-col justify-center px-4 py-8 sm:px-6 sm:py-12"
    >
      <LogoAuth className="mx-auto mb-6 w-fit rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:mb-8" />

      <div className="-mx-4 border-y bg-card px-4 py-8 shadow-sm sm:mx-auto sm:w-full sm:max-w-lg sm:rounded-2xl sm:border sm:p-10">
        <IconeEtat>
          <LockKeyhole />
        </IconeEtat>
        <h1 className={classesTitre}>Connexion à l&apos;administration</h1>
        <p className={classesIntro}>Accès réservé à l&apos;équipe Cleacode.</p>
        <FormulaireConnexionAdmin />
      </div>

      {/* Pour qui arrive ici par erreur */}
      <p className="mt-6 text-center text-sm text-pretty text-muted-foreground">
        Client professionnel&nbsp;?{" "}
        <Link
          href="/acces-pro/login"
          className="rounded-sm font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Connectez-vous à l&apos;espace pro
        </Link>
      </p>
    </main>
  );
}
