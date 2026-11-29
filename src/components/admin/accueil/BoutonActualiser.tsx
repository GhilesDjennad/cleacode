"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Relit les chiffres sans recharger la page. Le libellé ne change pas (le
// bouton garde sa largeur) : l'icône tourne, puis l'heure de l'en-tête change.
export function BoutonActualiser() {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();

  return (
    <Button
      variant="outline"
      aria-disabled={enCours || undefined}
      onClick={() => {
        if (!enCours) demarrer(() => router.refresh());
      }}
      className="h-10 px-3"
    >
      <RefreshCw
        className={cn("size-4", enCours && "motion-safe:animate-spin")}
        aria-hidden="true"
      />
      Actualiser
    </Button>
  );
}
