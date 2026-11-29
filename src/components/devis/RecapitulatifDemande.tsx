"use client";

import { useState } from "react";
import { ImageOff, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { RecapitulatifDevis } from "@/lib/devis/recapitulatif";

type ImageCleProps = {
  url: string;
  legende: string;
  className: string;
  onEchec: () => void;
};

function ImageCle({ url, legende, className, onEchec }: ImageCleProps) {
  return (
    // L'adresse de la page contient l'identifiant du devis : on ne
    // l'envoie pas au site qui héberge la photo (referrerPolicy). Pas de
    // loading="lazy" : l'adresse signée de la photo expire vite.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(img) => {
        // Si le chargement a échoué avant que React prenne la main sur la
        // page, onError n'a jamais été appelé : on le détecte ici.
        if (img?.complete && img.naturalWidth === 0) onEchec();
      }}
      src={url}
      alt={`${legende} de votre clé`}
      referrerPolicy="no-referrer"
      decoding="async"
      className={className}
      onError={onEchec}
    />
  );
}

// Contour à 10 % de noir pur : le bord de la photo reste net sur le gris
const contourPhoto = "outline outline-1 -outline-offset-1 outline-black/10";

function PhotoDevis({ url, legende }: { url: string | null; legende: string }) {
  // On retient l'adresse qui a échoué (et non un simple « échec ») : si la
  // page reçoit une nouvelle adresse, l'ancien échec ne compte plus.
  const [miniatureEnEchec, setMiniatureEnEchec] = useState<string | null>(null);
  const [agrandieEnEchec, setAgrandieEnEchec] = useState<string | null>(null);

  return (
    <figure className="flex flex-col gap-2">
      {url && miniatureEnEchec !== url ? (
        <Dialog>
          <DialogTrigger
            aria-label={`Agrandir la ${legende.toLowerCase()}`}
            className="group relative block w-full cursor-zoom-in rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <ImageCle
              url={url}
              legende={legende}
              className={`aspect-[4/3] w-full rounded-lg bg-muted object-contain ${contourPhoto}`}
              onEchec={() => setMiniatureEnEchec(url)}
            />
            {/* Indice d'agrandissement, plus marqué au survol */}
            <span
              aria-hidden="true"
              className="absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm ring-1 ring-black/5 transition-transform group-hover:scale-110"
            >
              <Maximize2 className="size-4" />
            </span>
          </DialogTrigger>
          <DialogContent className="gap-3 p-4 sm:max-w-3xl">
            <DialogHeader className="min-h-8 justify-center pr-10">
              <DialogTitle>{legende} de votre clé</DialogTitle>
            </DialogHeader>
            {agrandieEnEchec === url ? (
              <p className="rounded-lg bg-muted p-6 text-center text-sm text-muted-foreground">
                Cette photo n&apos;est plus disponible. Rechargez la page pour
                la revoir.
              </p>
            ) : (
              <ImageCle
                url={url}
                legende={legende}
                className="max-h-[75vh] w-full rounded-lg bg-muted object-contain"
                onEchec={() => setAgrandieEnEchec(url)}
              />
            )}
          </DialogContent>
        </Dialog>
      ) : (
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted p-3 text-center text-xs text-pretty text-muted-foreground">
          <ImageOff aria-hidden="true" className="size-5" />
          Photo momentanément indisponible
        </div>
      )}
      <figcaption className="text-sm text-muted-foreground">
        {legende}
      </figcaption>
    </figure>
  );
}

// Ce que le client a envoyé : de quoi vérifier que le devis porte bien sur
// sa clé. Les coordonnées arrivent déjà masquées du serveur.
export function RecapitulatifDemande({
  recapitulatif,
}: {
  recapitulatif: RecapitulatifDevis;
}) {
  return (
    <section
      aria-labelledby="titre-recapitulatif"
      className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8"
    >
      <h2
        id="titre-recapitulatif"
        className="text-lg font-semibold text-balance"
      >
        Votre demande du {recapitulatif.dateDemande}
      </h2>
      <p className="mt-1 text-sm text-pretty text-muted-foreground">
        Le devis correspond à la clé de ces photos.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        <PhotoDevis url={recapitulatif.photoFaceUrl} legende="Photo de face" />
        <PhotoDevis url={recapitulatif.photoCoteUrl} legende="Photo de côté" />
      </div>

      <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 border-t pt-5 text-sm">
        <dt className="text-muted-foreground">Nom</dt>
        <dd className="break-words">
          {recapitulatif.prenom} {recapitulatif.nom}
        </dd>
        <dt className="text-muted-foreground">E-mail</dt>
        <dd className="break-words">{recapitulatif.emailMasque}</dd>
        <dt className="text-muted-foreground">Téléphone</dt>
        <dd className="tabular-nums">{recapitulatif.telephoneMasque}</dd>
      </dl>
      <p className="mt-4 text-xs text-pretty text-muted-foreground">
        Par sécurité, une partie de vos coordonnées est masquée.
      </p>
    </section>
  );
}
