"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { KeyRound } from "lucide-react";
import type { CleBrevetee } from "@/lib/types/catalogue";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";
import { getPrixEffectif } from "@/lib/catalogue/prix";
import { useClientConnecte } from "@/hooks/useClientConnecte";
import { ImageAvecWatermark } from "@/components/catalogue/ImageAvecWatermark";

type KeyCardProps = {
  cle: CleBrevetee;
};

export function KeyCard({ cle }: KeyCardProps) {
  const urlImage = getUrlPhotoCleBrevetee(cle.image);
  const { estPro } = useClientConnecte();
  const prixAffiche = getPrixEffectif(cle, estPro);

  return (
    <Link href={`/cles-brevetees/catalogue/${cle.reference}`}>
      <Card className="group relative flex h-full flex-col overflow-hidden border-transparent py-0 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {urlImage ? (
            <ImageAvecWatermark
              src={urlImage}
              alt={`${cle.marquePrincipale} ${cle.modele}`}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center">
              <KeyRound className="size-10 text-muted-foreground/40" />
              <p className="text-xs text-muted-foreground">
                Nous nous excusons de ne pas pouvoir publier les photos des clés
                brevetées de cette marque
              </p>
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

          <div className="mt-auto flex items-end justify-between pt-2">
            <span className="text-lg font-bold text-primary">
              {prixAffiche} €
            </span>
            <span className="text-xs text-muted-foreground">
              Réf. {cle.reference}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
