"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { ImageAvecWatermark } from "@/components/catalogue/ImageAvecWatermark";
// La règle qui transforme la colonne image en adresse est celle de
// l'administration : un nom de fichier du bucket, ou une adresse complète
import { adressePhoto } from "@/lib/admin/reglesCatalogueFord";
import { cn } from "@/lib/utils";

type PhotoCleFordProps = {
  image?: string;
  // Texte de remplacement de la photo
  nom: string;
};

// La photo de la fiche, filigranée. Elle ne s'affiche qu'une fois chargée :
// une adresse qui ne répond plus (fichier absent du bucket, ancien nom
// importé) laisse l'emplacement vide, jamais une image cassée. Sans photo :
// une bande discrète sur mobile, le carré vide dès md pour garder la mise en
// page.
export function PhotoCleFord({ image, nom }: PhotoCleFordProps) {
  const adresse = adressePhoto(image ?? null);
  const [etat, setEtat] = useState<"attente" | "chargee" | "absente">(
    "attente",
  );
  const chargee = adresse !== null && etat === "chargee";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl",
        chargee
          ? "aspect-square border bg-white"
          : "flex items-center gap-3 border border-dashed bg-card/60 p-4 text-sm text-muted-foreground md:aspect-square md:flex-col md:justify-center md:p-6 md:text-center",
      )}
    >
      {!chargee && (
        <>
          <KeyRound
            aria-hidden="true"
            className="size-6 shrink-0 text-muted-foreground/60 md:size-10"
          />
          Pas encore de photo pour cette clé
        </>
      )}
      {adresse !== null && etat !== "absente" && (
        <div className={cn("absolute inset-0", !chargee && "invisible")}>
          <ImageAvecWatermark
            src={adresse}
            alt={nom}
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            loading="eager"
            onLoad={() => setEtat("chargee")}
            onError={() => setEtat("absente")}
            className="object-contain p-6"
          />
        </div>
      )}
    </div>
  );
}
