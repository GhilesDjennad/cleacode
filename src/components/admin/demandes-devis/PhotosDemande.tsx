"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  Expand,
  ExternalLink,
  ImageOff,
  LoaderCircle,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DemandeAdmin } from "@/lib/admin/affichageDemandes";
import type { PhotosDemande as LiensPhotos } from "@/lib/admin/demandesDevis";
import { genererUrlPhotoDevis } from "@/lib/devis/actions";
import { cn } from "@/lib/utils";

// Les deux photos envoyées par le client : c'est sur elles que le devis se
// décide. Un clic ouvre la visionneuse plein écran, pour lire les crans.

type Vue = "face" | "cote";
type EtatPhoto = "chargement" | "affichee" | "erreur";

const VUES: { vue: Vue; libelle: string; court: string }[] = [
  { vue: "face", libelle: "Photo de face", court: "Face" },
  { vue: "cote", libelle: "Photo de côté", court: "Côté" },
];

const libelleDe = (vue: Vue) =>
  vue === "face" ? "Photo de face" : "Photo de côté";

type Props = { demande: DemandeAdmin; liens: LiensPhotos };

export function PhotosDemande({ demande, liens: liensServeur }: Props) {
  const id = useId();
  // Les liens signés du serveur ; un lien expiré ou refusé est redemandé ici.
  // Une relecture de la page ne les remplace pas : les photos ne clignotent pas.
  const [liens, setLiens] = useState<Record<Vue, string | null>>(liensServeur);
  const [etats, setEtats] = useState<Record<Vue, EtatPhoto>>({
    face: liensServeur.face ? "chargement" : "erreur",
    cote: liensServeur.cote ? "chargement" : "erreur",
  });
  const [relances, setRelances] = useState<Record<Vue, boolean>>({
    face: false,
    cote: false,
  });
  // La vue reste connue après la fermeture : le contenu ne disparaît pas
  // pendant l'animation de sortie
  const [visionneuse, setVisionneuse] = useState<{
    ouverte: boolean;
    vue: Vue;
  }>({ ouverte: false, vue: "face" });
  const client = `${demande.prenom} ${demande.nom}`;

  function noter(vue: Vue, etat: EtatPhoto) {
    setEtats((actuels) =>
      actuels[vue] === etat ? actuels : { ...actuels, [vue]: etat },
    );
  }

  async function relancer(vue: Vue) {
    if (relances[vue]) return;
    setRelances((actuelles) => ({ ...actuelles, [vue]: true }));
    const libelle = libelleDe(vue).toLowerCase();
    try {
      const resultat = await genererUrlPhotoDevis(cheminDe(vue));
      const lien = resultat.success ? (resultat.url ?? null) : null;
      if (lien) {
        setLiens((actuels) => ({ ...actuels, [vue]: lien }));
        noter(vue, "chargement");
      } else {
        toast.error(
          `La ${libelle} n'a pas pu être chargée. Réessayez dans un instant.`,
        );
      }
    } catch {
      toast.error(
        `La ${libelle} n'a pas pu être chargée. Vérifiez la connexion, puis réessayez.`,
      );
    } finally {
      setRelances((actuelles) => ({ ...actuelles, [vue]: false }));
    }
  }

  const cheminDe = (vue: Vue) =>
    vue === "face" ? demande.photoFacePath : demande.photoCotePath;

  const photo = (vue: Vue) => ({
    vue,
    libelle: libelleDe(vue),
    lien: liens[vue],
    original: `/admin/photo-devis?chemin=${encodeURIComponent(cheminDe(vue))}`,
    etat: etats[vue],
    relance: relances[vue],
    onEtat: (etat: EtatPhoto) => noter(vue, etat),
    onRelancer: () => void relancer(vue),
  });

  return (
    <section aria-labelledby={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={id} className="font-semibold">
          Photos de la clé
        </h3>
        <p className="text-sm text-muted-foreground">
          Cliquez sur une photo pour l&apos;agrandir.
        </p>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {VUES.map(({ vue }) => (
          <li key={vue}>
            <Vignette
              {...photo(vue)}
              onOuvrir={() => setVisionneuse({ ouverte: true, vue })}
            />
          </li>
        ))}
      </ul>

      <Visionneuse
        ouverte={visionneuse.ouverte}
        photo={photo(visionneuse.vue)}
        client={client}
        onVue={(vue) => setVisionneuse({ ouverte: true, vue })}
        onFermer={() =>
          setVisionneuse((actuelle) => ({ ...actuelle, ouverte: false }))
        }
      />
    </section>
  );
}

type Photo = {
  vue: Vue;
  libelle: string;
  // Le lien signé affiché par <img>, valable une minute
  lien: string | null;
  // L'adresse qui en crée un neuf à chaque clic
  original: string;
  etat: EtatPhoto;
  relance: boolean;
  onEtat: (etat: EtatPhoto) => void;
  onRelancer: () => void;
};

function Vignette({
  libelle,
  lien,
  etat,
  relance,
  onEtat,
  onRelancer,
  onOuvrir,
}: Photo & { onOuvrir: () => void }) {
  return (
    <figure className="flex flex-col gap-2">
      {/* Le contour de focus est porté par le cadre : celui du bouton serait
          coupé par overflow-hidden */}
      <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted ring-1 ring-border has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-ring">
        {lien && etat !== "erreur" ? (
          <button
            type="button"
            onClick={onOuvrir}
            aria-label={`Agrandir la ${libelle.toLowerCase()}`}
            className="group absolute inset-0 cursor-zoom-in outline-none"
          >
            {etat === "chargement" ? (
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-muted motion-safe:animate-pulse"
              />
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element -- lien signé temporaire de Supabase, que l'optimisation de next/image ne peut pas mettre en cache */}
            <img
              key={lien}
              ref={(image) => verifierImage(image, onEtat)}
              src={lien}
              alt=""
              decoding="async"
              onLoad={() => onEtat("affichee")}
              onError={() => onEtat("erreur")}
              className={cn(
                "relative size-full object-contain transition-opacity duration-300 motion-reduce:transition-none",
                etat === "affichee" ? "opacity-100" : "opacity-0",
              )}
            />
            <span
              aria-hidden="true"
              className="absolute right-2 bottom-2 flex size-8 items-center justify-center rounded-md bg-card/90 text-foreground shadow-xs ring-1 ring-border transition-colors group-hover:bg-card"
            >
              <Expand className="size-4" />
            </span>
          </button>
        ) : (
          <PhotoIndisponible
            libelle={libelle}
            relance={relance}
            onRelancer={onRelancer}
          />
        )}
      </div>
      <figcaption className="text-sm text-muted-foreground">
        {libelle}
      </figcaption>
    </figure>
  );
}

// Une image déjà chargée (ou déjà en échec) avant l'arrivée de React ne
// déclenche plus onLoad ni onError : son état est lu directement
function verifierImage(
  image: HTMLImageElement | null,
  onEtat: (etat: EtatPhoto) => void,
) {
  if (!image?.complete) return;
  onEtat(image.naturalWidth > 0 ? "affichee" : "erreur");
}

function PhotoIndisponible({
  libelle,
  relance,
  onRelancer,
  sombre = false,
}: {
  libelle: string;
  relance: boolean;
  onRelancer: () => void;
  sombre?: boolean;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
      <ImageOff
        className={cn(
          "size-5",
          sombre ? "text-sidebar-foreground/70" : "text-muted-foreground",
        )}
        aria-hidden="true"
      />
      <p
        className={cn(
          "text-sm",
          sombre ? "text-sidebar-foreground/80" : "text-muted-foreground",
        )}
      >
        {libelle} indisponible
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={onRelancer}
        aria-disabled={relance || undefined}
      >
        {relance ? (
          <LoaderCircle
            className="motion-safe:animate-spin"
            aria-hidden="true"
          />
        ) : (
          <RotateCw aria-hidden="true" />
        )}
        Réessayer<span className="sr-only"> la {libelle.toLowerCase()}</span>
      </Button>
    </div>
  );
}

// Agrandie, une photo est deux à trois fois plus grande qu'à l'écran : sa
// vraie taille si elle tient dans cet écart
function largeurAgrandie(image: HTMLImageElement) {
  const ajustee = image.getBoundingClientRect().width;
  return Math.max(ajustee * 2, Math.min(image.naturalWidth, ajustee * 3));
}

type PropsVisionneuse = {
  ouverte: boolean;
  photo: Photo;
  client: string;
  onVue: (vue: Vue) => void;
  onFermer: () => void;
};

// Plein écran, sur le bleu nuit de la barre latérale. Clic sur la photo :
// zoom à cet endroit, puis glisser pour se déplacer ; flèches : l'autre photo ;
// Échap : retour au panneau.
function Visionneuse({
  ouverte,
  photo,
  client,
  onVue,
  onFermer,
}: PropsVisionneuse) {
  const zone = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const glissement = useRef<{
    x: number;
    y: number;
    gauche: number;
    haut: number;
    bouge: boolean;
  } | null>(null);
  // null : photo ajustée à l'écran. Sinon, la largeur agrandie et le point
  // (en proportion de la photo) à amener au centre.
  const [zoom, setZoom] = useState<{
    largeur: number;
    x: number;
    y: number;
  } | null>(null);
  const { vue, libelle, lien, original, etat, relance, onEtat, onRelancer } =
    photo;
  const visible = lien !== null && etat !== "erreur";

  // Le point visé arrive au centre ; la zone prend le focus pour que les
  // flèches du clavier fassent défiler la photo
  useLayoutEffect(() => {
    const cadre = zone.current;
    const photoAgrandie = image.current;
    if (!zoom || !cadre || !photoAgrandie) return;
    cadre.scrollLeft =
      zoom.x * photoAgrandie.offsetWidth - cadre.clientWidth / 2;
    cadre.scrollTop =
      zoom.y * photoAgrandie.offsetHeight - cadre.clientHeight / 2;
    cadre.focus({ preventScroll: true });
  }, [zoom]);

  function agrandir(point?: { x: number; y: number }) {
    const photoAjustee = image.current;
    if (!photoAjustee || etat !== "affichee") return;
    setZoom({
      largeur: largeurAgrandie(photoAjustee),
      ...(point ?? { x: 0.5, y: 0.5 }),
    });
  }

  function changer(suivante: Vue) {
    setZoom(null);
    onVue(suivante);
  }

  function fermer() {
    setZoom(null);
    onFermer();
  }

  function cliquer(evenement: MouseEvent<HTMLImageElement>) {
    // La fin d'un glissement n'est pas un clic
    if (glissement.current?.bouge) {
      glissement.current = null;
      return;
    }
    glissement.current = null;
    if (zoom) {
      setZoom(null);
      return;
    }
    const boite = evenement.currentTarget.getBoundingClientRect();
    agrandir({
      x: (evenement.clientX - boite.left) / boite.width,
      y: (evenement.clientY - boite.top) / boite.height,
    });
  }

  // À la souris, la photo agrandie se déplace en la faisant glisser ; au
  // doigt, la zone défile d'elle-même
  function appuyer(evenement: PointerEvent<HTMLImageElement>) {
    const cadre = zone.current;
    if (
      !zoom ||
      !cadre ||
      evenement.pointerType !== "mouse" ||
      evenement.button !== 0
    )
      return;
    evenement.preventDefault();
    evenement.currentTarget.setPointerCapture(evenement.pointerId);
    glissement.current = {
      x: evenement.clientX,
      y: evenement.clientY,
      gauche: cadre.scrollLeft,
      haut: cadre.scrollTop,
      bouge: false,
    };
  }

  function glisser(evenement: PointerEvent<HTMLImageElement>) {
    const depart = glissement.current;
    const cadre = zone.current;
    if (!depart || !cadre) return;
    const dx = evenement.clientX - depart.x;
    const dy = evenement.clientY - depart.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) depart.bouge = true;
    cadre.scrollLeft = depart.gauche - dx;
    cadre.scrollTop = depart.haut - dy;
  }

  function auClavier(evenement: KeyboardEvent<HTMLDivElement>) {
    // Photo agrandie : les flèches la font défiler
    if (
      zoom ||
      (evenement.key !== "ArrowLeft" && evenement.key !== "ArrowRight")
    )
      return;
    evenement.preventDefault();
    changer(vue === "face" ? "cote" : "face");
  }

  return (
    <Dialog
      open={ouverte}
      onOpenChange={(ouvrir, details) => {
        if (ouvrir) return;
        // Photo agrandie : Échap revient d'abord à la vue d'ensemble
        if (zoom && details.reason === "escape-key") {
          setZoom(null);
          return;
        }
        fermer();
      }}
    >
      <DialogContent
        showCloseButton={false}
        initialFocus={boutonFermer}
        onKeyDown={auClavier}
        className="top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-sidebar p-0 text-sidebar-foreground ring-0 sm:max-w-none"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-sidebar-border px-3 py-2 sm:px-4">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-base font-semibold">
              {libelle}
            </DialogTitle>
            <DialogDescription className="truncate text-sm text-sidebar-foreground/70">
              Clé de {client}
            </DialogDescription>
          </div>

          <div
            role="group"
            aria-label="Photo affichée"
            className="flex rounded-lg bg-sidebar-accent/60 p-0.5"
          >
            {VUES.map(({ vue: autre, court }) => (
              <button
                key={autre}
                type="button"
                aria-pressed={autre === vue}
                onClick={() => {
                  if (autre !== vue) changer(autre);
                }}
                className={cn(
                  "min-h-10 rounded-md px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sidebar-ring",
                  autre === vue
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:text-sidebar-foreground",
                )}
              >
                {court}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <BoutonSombre
              onClick={() => (zoom ? setZoom(null) : agrandir())}
              aria-pressed={zoom !== null}
              aria-disabled={etat !== "affichee" || undefined}
            >
              {zoom ? (
                <ZoomOut aria-hidden="true" />
              ) : (
                <ZoomIn aria-hidden="true" />
              )}
              <span className="sr-only">Zoomer sur la photo</span>
            </BoutonSombre>
            {/* Rien à ouvrir si la photo ne s'affiche pas */}
            {visible ? (
              <a
                href={original}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                <span className="sr-only">
                  Ouvrir l&apos;original dans un nouvel onglet
                </span>
              </a>
            ) : null}
            <BoutonSombre ref={boutonFermer} onClick={fermer}>
              <X aria-hidden="true" />
              <span className="sr-only">Fermer la visionneuse</span>
            </BoutonSombre>
          </div>
        </div>

        <div
          ref={zone}
          role={zoom ? "region" : undefined}
          aria-label={zoom ? `${libelle} agrandie` : undefined}
          tabIndex={zoom ? 0 : undefined}
          className={cn(
            "relative min-h-0 flex-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset",
            zoom ? "overflow-auto" : "overflow-hidden",
          )}
        >
          {visible ? (
            <div
              className={cn(
                "flex",
                zoom
                  ? "min-h-full min-w-fit"
                  : "size-full items-center justify-center p-4 sm:p-8",
              )}
            >
              {etat === "chargement" ? (
                <LoaderCircle
                  className="absolute top-1/2 left-1/2 size-6 -translate-1/2 text-sidebar-foreground/70 motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element -- lien signé temporaire de Supabase, que l'optimisation de next/image ne peut pas mettre en cache */}
              <img
                key={lien}
                ref={image}
                src={lien}
                alt={`${libelle} de la clé de ${client}`}
                draggable={false}
                onLoad={() => onEtat("affichee")}
                onError={() => onEtat("erreur")}
                onClick={cliquer}
                onPointerDown={appuyer}
                onPointerMove={glisser}
                style={zoom ? { width: zoom.largeur } : undefined}
                className={cn(
                  "select-none",
                  zoom
                    ? "m-auto max-w-none cursor-grab active:cursor-grabbing"
                    : "max-h-full max-w-full cursor-zoom-in object-contain",
                  etat !== "affichee" && "opacity-0",
                )}
              />
            </div>
          ) : (
            <PhotoIndisponible
              libelle={libelle}
              relance={relance}
              onRelancer={onRelancer}
              sombre
            />
          )}
        </div>

        <p className="border-t border-sidebar-border px-4 py-2 text-center text-xs text-pretty text-sidebar-foreground/70">
          {zoom ? (
            <>
              Faites glisser la photo pour vous déplacer, cliquez pour revenir à
              la vue d&apos;ensemble.
              <span className="hidden md:inline">
                {" "}
                Échap&nbsp;: vue d&apos;ensemble.
              </span>
            </>
          ) : (
            <>
              Cliquez sur la photo pour zoomer à cet endroit.
              <span className="hidden md:inline">
                {" "}
                Flèches gauche et droite&nbsp;: l&apos;autre photo. Échap&nbsp;:
                fermer.
              </span>
            </>
          )}
        </p>
      </DialogContent>
    </Dialog>
  );
}

function BoutonSombre({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex size-10 items-center justify-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}
