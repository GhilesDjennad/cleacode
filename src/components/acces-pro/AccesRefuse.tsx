"use client";

import Link from "next/link";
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
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <Lock className="size-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Connexion requise</h1>
        <p className="text-muted-foreground">
          Vous devez vous connecter pour accéder à ce catalogue.
        </p>
        <Button render={<Link href={loginHref} />}>Se connecter</Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <ShieldOff className="size-12 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Accès non autorisé</h1>
      <p className="text-muted-foreground">
        Vous n&apos;avez pas les droits d&apos;accès à ce catalogue.
      </p>
      <Button render={<Link href="/" />}>Retour à l&apos;accueil</Button>
    </main>
  );
}
