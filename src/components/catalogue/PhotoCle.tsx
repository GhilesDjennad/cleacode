"use client";

import { useState, type PointerEvent } from "react";
import { KeyRound } from "lucide-react";
import { ImageAvecWatermark } from "@/components/catalogue/ImageAvecWatermark";
import { cn } from "@/lib/utils";

type PhotoCleProps = {
  urlImage: string | undefined;
  nom: string;
};

const ORIGINE_CENTRE = "50% 50%";

export function PhotoCle({ urlImage, nom }: PhotoCleProps) {
  const [zoomActif, setZoomActif] = useState(false);
  const [origineZoom, setOrigineZoom] = useState(ORIGINE_CENTRE);

  // Le zoom suit la souris. Sur écran tactile, un simple tap simule un
  // « survol » qui resterait bloqué : seul le pointeur souris est écouté.
  function placerOrigine(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigineZoom(`${x}% ${y}%`);
  }

  function handlePointerEnter(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    placerOrigine(e);
    setZoomActif(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    placerOrigine(e);
  }

  return (
    <div
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setZoomActif(false)}
      className={cn(
        "relative aspect-square self-start overflow-hidden rounded-2xl border bg-white lg:sticky lg:top-32",
        urlImage && "cursor-zoom-in",
      )}
    >
      {urlImage ? (
        <ImageAvecWatermark
          src={urlImage}
          alt={`Photo de la clé brevetée ${nom}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          style={{ transformOrigin: origineZoom }}
          className={cn(
            "object-contain p-6 transition-transform duration-200 motion-reduce:transition-none",
            zoomActif ? "scale-200" : "scale-100",
          )}
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <KeyRound
            aria-hidden="true"
            className="size-16 text-muted-foreground/30"
          />
          <p className="text-sm text-pretty text-muted-foreground">
            Nous nous excusons de ne pas pouvoir publier les photos des clés
            brevetées de cette marque
          </p>
        </div>
      )}
    </div>
  );
}
