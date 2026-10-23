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
          className="flex size-20 items-center justify-center rounded-full bg-primary/10"
        >
          <Lock className="size-10 text-primary" aria-hidden="true" />
        </motion.div>
        <h1 className="text-2xl font-bold">Connexion requise</h1>
        <p className="text-muted-foreground">
          Vous devez vous connecter pour accéder à ce catalogue.
        </p>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              className="cursor-pointer"
              render={<Link href={loginHref} />}
            >
              Se connecter
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              variant="outline"
              className="cursor-pointer"
              render={<Link href="/" />}
            >
              Revenir à l&apos;accueil
            </Button>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <motion.div
        animate={{ rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2 }}
        className="flex size-20 items-center justify-center rounded-full bg-destructive/10"
      >
        <ShieldOff className="size-10 text-destructive" aria-hidden="true" />
      </motion.div>
      <h1 className="text-2xl font-bold">Accès non autorisé</h1>
      <p className="text-muted-foreground">
        Vous n&apos;avez pas les droits d&apos;accès à ce catalogue.
      </p>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Button className="cursor-pointer" render={<Link href="/" />}>
          Retour à l&apos;accueil
        </Button>
      </motion.div>
    </main>
  );
}
