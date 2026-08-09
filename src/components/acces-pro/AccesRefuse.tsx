"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Lock, ShieldOff } from "lucide-react";

type AccesRefuseProps = {
  raison: "non_connecte" | "mauvais_type";
  redirectVers?: string;
};

export function AccesRefuse({ raison, redirectVers }: AccesRefuseProps) {
  if (raison === "non_connecte") {
    const loginHref = redirectVers
      ? `/acces-pro/login?redirect=${encodeURIComponent(redirectVers)}`
      : "/acces-pro/login";

    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
        <motion.div
          animate={{ rotate: [0, -8, 8, -8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
        >
          <Lock className="size-12 text-muted-foreground" />
        </motion.div>
        <h1 className="text-2xl font-bold">Connexion requise</h1>
        <p className="text-muted-foreground">
          Vous devez vous connecter pour accéder à ce catalogue.
        </p>
        <div className="flex gap-2">
          <Button render={<Link href={loginHref} />}>Se connecter</Button>
          <Button variant="outline" render={<Link href="/" />}>
            Revenir à l&apos;accueil
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <motion.div
        animate={{ rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
      >
        <ShieldOff className="size-12 text-muted-foreground" />
      </motion.div>
      <h1 className="text-2xl font-bold">Accès non autorisé</h1>
      <p className="text-muted-foreground">
        Vous n&apos;avez pas les droits d&apos;accès à ce catalogue.
      </p>
      <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
    </main>
  );
}
