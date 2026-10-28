"use client";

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
};

type PhotoDevisProps = {
  url: string | null;
  legende: string;
};

function ImageCle({ url, legende, className }: ImageCleProps) {
  return (
    // L'adresse de la page contient l'identifiant du devis : on ne
    // l'envoie pas au site qui héberge la photo (referrerPolicy).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={`${legende} de votre clé`}
      referrerPolicy="no-referrer"
      decoding="async"
      className={className}
    />
  );
}

function PhotoDevis({ url, legende }: PhotoDevisProps) {
  return (
    <figure className="flex flex-col gap-1">
      {url ? (
        <Dialog>
          <DialogTrigger
            aria-label={`Agrandir la ${legende.toLowerCase()}`}
            className="block w-full cursor-zoom-in rounded-lg outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ImageCle
              url={url}
              legende={legende}
              className="aspect-[4/3] w-full rounded-lg border bg-muted object-contain"
            />
          </DialogTrigger>
          <DialogContent className="gap-3 p-4 sm:max-w-2xl">
            <DialogHeader className="min-h-8 justify-center pr-10">
              <DialogTitle>{legende} de votre clé</DialogTitle>
            </DialogHeader>
            <ImageCle
              url={url}
              legende={legende}
              className="max-h-[70vh] w-full rounded-lg bg-muted object-contain"
            />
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
