"use client";

import { useState } from "react";
import type { RecapitulatifDevis } from "@/lib/devis/recapitulatif";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type RecapitulatifDemandeProps = {
  recapitulatif: RecapitulatifDevis;
};

type ImageCleProps = {
  url: string;
  legende: string;
  className: string;
  onEchec: () => void;
};

type PhotoDevisProps = {
  url: string | null;
  legende: string;
};

function ImageCle({ url, legende, className, onEchec }: ImageCleProps) {
  return (
    // L'adresse de la page contient l'identifiant du devis : on ne
    // l'envoie pas au site qui héberge la photo (referrerPolicy).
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

function PhotoDevis({ url, legende }: PhotoDevisProps) {
  // On retient l'adresse qui a échoué (et non un simple « échec ») : si la
  // page reçoit une nouvelle adresse, l'ancien échec ne compte plus.
  const [miniatureEnEchec, setMiniatureEnEchec] = useState<string | null>(null);
  const [agrandieEnEchec, setAgrandieEnEchec] = useState<string | null>(null);

  return (
    <figure className="flex flex-col gap-1">
      {url && miniatureEnEchec !== url ? (
        <Dialog>
          <DialogTrigger
            aria-label={`Agrandir la ${legende.toLowerCase()}`}
            className="block w-full cursor-zoom-in rounded-lg outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ImageCle
              url={url}
              legende={legende}
              className="aspect-[4/3] w-full rounded-lg border bg-muted object-contain"
              onEchec={() => setMiniatureEnEchec(url)}
            />
          </DialogTrigger>
          <DialogContent className="gap-3 p-4 sm:max-w-2xl">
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
                className="max-h-[70vh] w-full rounded-lg bg-muted object-contain"
                onEchec={() => setAgrandieEnEchec(url)}
              />
            )}
          </DialogContent>
        </Dialog>
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed bg-muted p-2 text-center text-xs text-muted-foreground">
          Photo momentanément indisponible
        </div>
      )}
      <figcaption className="text-center text-xs text-muted-foreground">
        {legende}
      </figcaption>
    </figure>
  );
}

export function RecapitulatifDemande({
  recapitulatif,
}: RecapitulatifDemandeProps) {
  return (
    <section
      aria-labelledby="titre-recapitulatif"
      className="flex w-full flex-col gap-4 rounded-xl border bg-card p-4 text-left"
    >
      <h2 id="titre-recapitulatif" className="text-sm font-semibold">
        Votre demande du {recapitulatif.dateDemande}
      </h2>

      <div className="grid grid-cols-2 gap-3">
        <PhotoDevis url={recapitulatif.photoFaceUrl} legende="Photo de face" />
        <PhotoDevis url={recapitulatif.photoCoteUrl} legende="Photo de côté" />
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Nom</dt>
        <dd>
          {recapitulatif.prenom} {recapitulatif.nom}
        </dd>
        <dt className="text-muted-foreground">Email</dt>
        <dd>{recapitulatif.emailMasque}</dd>
        <dt className="text-muted-foreground">Téléphone</dt>
        <dd>{recapitulatif.telephoneMasque}</dd>
      </dl>

      <p className="text-xs text-muted-foreground">
        Par sécurité, une partie de vos coordonnées est masquée.
      </p>
    </section>
  );
}
