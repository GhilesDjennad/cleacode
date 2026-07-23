"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KeyRound } from "lucide-react";
import { useCart } from "@/lib/catalogue/CartContext";
import type { CleBrevetee } from "@/lib/types/catalogue";

type KeyCardProps = {
  cle: CleBrevetee;
};

export function KeyCard({ cle }: KeyCardProps) {
  const { ajouter } = useCart();

  return (
    <Card className="relative flex h-full flex-col overflow-hidden py-0">
      <div className="absolute right-2 top-2 z-10 rounded bg-black px-2 py-0.5 text-xs font-bold text-white">
        {cle.reference}
      </div>

      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        {cle.image &&
        (cle.image.startsWith("/") || cle.image.startsWith("http")) ? (
          <Image
            src={cle.image}
            alt={`${cle.marquePrincipale} ${cle.modele}`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <KeyRound className="size-14 text-muted-foreground/40" />
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="text-sm font-semibold leading-tight">
            {cle.marquePrincipale} {cle.modele}
          </h3>
          {cle.marqueAlternative && (
            <span className="text-xs text-muted-foreground">
              {cle.marqueAlternative}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-primary">{cle.prix} €</span>
          <Button size="sm" onClick={() => ajouter(cle)}>
            Ajouter
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
