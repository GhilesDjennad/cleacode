"use client";

import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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
    <Link
      href={`/cles-brevetees/catalogue/${cle.reference}`}
      className="group/carte block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="relative flex h-full flex-col gap-0 overflow-hidden border-transparent py-0 transition-[transform,box-shadow,border-color] duration-300 group-hover/carte:border-primary/30 group-hover/carte:shadow-lg motion-safe:group-hover/carte:-translate-y-1">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {urlImage ? (
            // alt vide : le nom de la clé est déjà lu dans le titre du même lien
            <ImageAvecWatermark
              src={urlImage}
              alt=""
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 motion-safe:group-hover/carte:scale-105"
            />
          ) : (
            // Message visuel seulement : sinon il serait lu dans le nom du lien, sur chaque carte
            <div
              aria-hidden="true"
              className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center"
            >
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
            <h3 className="text-sm leading-tight font-semibold">
              {cle.marquePrincipale} {cle.modele}
            </h3>
            {cle.marqueAlternative && (
              <span className="text-xs text-muted-foreground">
                {cle.marqueAlternative}
              </span>
            )}
          </div>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 pt-2">
            <span className="text-lg font-bold text-primary">
              {prixAffiche}&nbsp;€
            </span>
            <span className="text-xs text-muted-foreground">
              Réf.&nbsp;{cle.reference}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
