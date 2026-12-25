"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Camera, CircleAlert, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";
import { cn } from "@/lib/utils";

export type VueCle = "face" | "cote";

type ChampPhotoProps = {
  id: string;
  vue: VueCle;
  titre: string;
  // Cadrage attendu, affiché sous le dessin tant que la photo manque
  consigne: string;
  // Conseils communs aux deux photos, lus avec le champ par les lecteurs d'écran
  idConseils?: string;
  fichier: File | undefined;
  erreur: string | undefined;
  onChange: (fichier: File | undefined) => void;
  onErreur: (message: string | undefined) => void;
};

// Emplacement d'une photo : le dessin montre le cadrage tant qu'elle manque,
// puis l'aperçu prend toute la place pour qu'on vérifie qu'elle est nette.
export function ChampPhoto({
  id,
  vue,
  titre,
  consigne,
  idConseils,
  fichier,
  erreur,
  onChange,
  onErreur,
}: ChampPhotoProps) {
  const champ = useRef<HTMLInputElement>(null);
  const appareil = useRef<HTMLInputElement>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [preparation, setPreparation] = useState(false);
  const [survol, setSurvol] = useState(false);

  useEffect(() => {
    if (!fichier) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setApercu(null);
      return;
    }
    const url = URL.createObjectURL(fichier);
    setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [fichier]);

  async function traiter(brut: File) {
    onErreur(undefined);
    setPreparation(true);
    try {
      const resultat = await preparerFichier(brut, "photo");
      if (resultat.ok) onChange(resultat.fichier);
      else onErreur(resultat.message);
    } catch (err) {
      console.error("Préparation de la photo impossible :", err);
      onErreur("Cette photo n'a pas pu être préparée. Essayez avec une autre.");
    } finally {
      setPreparation(false);
    }
  }

  function handleChoix(e: ChangeEvent<HTMLInputElement>) {
    const brut = e.target.files?.[0];
    // On vide le champ : sinon, rechoisir le même fichier ne redéclenche pas l'événement.
    e.target.value = "";
    if (brut) void traiter(brut);
  }

  // Glisser-déposer : un plus sur ordinateur, le bouton reste la voie principale.
  function handleSurvol(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!preparation) setSurvol(true);
  }

  function handleSortie(e: DragEvent<HTMLDivElement>) {
    const vers = e.relatedTarget;
    if (vers instanceof Node && e.currentTarget.contains(vers)) return;
    setSurvol(false);
  }

  function handleDepot(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setSurvol(false);
    const brut = e.dataTransfer.files[0];
    if (brut && !preparation) void traiter(brut);
  }

  function retirer() {
    onChange(undefined);
    // Le bouton disparaît avec la photo : le focus revient sur le champ.
    requestAnimationFrame(() => champ.current?.focus());
  }

  const idTitre = `${id}-titre`;
  const idEtat = `${id}-etat`;
  const idErreur = `${id}-erreur`;
  const description =
    [idConseils, fichier && idEtat, erreur && idErreur]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <span id={idTitre} className="text-sm font-medium">
        {titre}
      </span>

      <div
        onDragOver={handleSurvol}
        onDragLeave={handleSortie}
        onDrop={handleDepot}
        className={cn(
          "relative aspect-3/2 overflow-hidden rounded-xl border-2 transition-colors has-focus-visible:ring-3",
          apercu
            ? "border-border bg-muted"
            : "border-dashed border-input bg-muted/40 hover:border-primary/60 hover:bg-primary/5",
          // En erreur, le bord reste rouge même avec le contour de focus.
          erreur
            ? "border-destructive has-focus-visible:ring-destructive/20"
            : "has-focus-visible:border-ring has-focus-visible:ring-ring/50",
          survol && "border-primary bg-primary/10",
        )}
      >
        {apercu ? (
          // eslint-disable-next-line @next/next/no-img-element -- aperçu local (URL.createObjectURL), hors de portée de next/image
          <img
            src={apercu}
            alt={`Aperçu : ${titre.toLowerCase()}`}
            className="size-full object-contain"
          />
        ) : (
          <label
            htmlFor={id}
            className="flex size-full cursor-pointer flex-col items-center justify-center gap-3 p-4 text-center"
          >
            {preparation ? (
              <Spinner className="size-6 text-primary" />
            ) : (
              <SilhouetteCle
                vue={vue}
                className="w-3/5 max-w-40 text-muted-foreground/80"
              />
            )}
            <span className="text-sm font-medium text-primary">
              {preparation
                ? "Préparation de la photo…"
                : survol
                  ? "Déposer la photo"
                  : "Ajouter la photo"}
              {!preparation && !survol && (
                <span className="hidden font-normal text-muted-foreground pointer-fine:inline">
                  {" "}
                  ou la glisser ici
                </span>
              )}
            </span>
            <span className="text-xs text-pretty text-muted-foreground">
              {consigne}
            </span>
          </label>
        )}

        {/* Photo déjà là : un dépôt la remplace. */}
        {apercu && survol && (
          <div className="absolute inset-0 flex items-center justify-center bg-primary/10 text-sm font-medium text-primary">
            Déposer pour remplacer
          </div>
        )}

        {/* Champ réel, invisible : le cadre entier s'ouvre au clic (label),
            et le contour de focus s'affiche sur le cadre (has-focus-visible). */}
        <input
          ref={champ}
          id={id}
          type="file"
          accept=".jpg,.jpeg,.png"
          className="sr-only"
          tabIndex={apercu ? -1 : undefined}
          aria-labelledby={idTitre}
          aria-describedby={description}
          aria-invalid={erreur ? true : undefined}
          disabled={preparation}
          onChange={handleChoix}
        />
      </div>

      {fichier && (
        <span id={idEtat} className="sr-only">
          Photo ajoutée : {fichier.name}
        </span>
      )}

      {/* Sur Android, Chrome ouvre la galerie sans proposer l'appareil photo :
          capture l'ouvre directement. Réservé aux écrans tactiles. */}
      <input
        ref={appareil}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleChoix}
      />
      <Button
        type="button"
        variant="outline"
        className="hidden h-11 cursor-pointer gap-1.5 pointer-coarse:flex"
        disabled={preparation}
        aria-label={`${apercu ? "Reprendre" : "Prendre"} la photo : ${titre}`}
        onClick={() => appareil.current?.click()}
      >
        <Camera aria-hidden="true" />
        {apercu ? "Reprendre la photo" : "Prendre la photo"}
      </Button>

      {apercu && (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-9 flex-1 cursor-pointer gap-1.5 px-3 sm:flex-none"
            onClick={() => champ.current?.click()}
          >
            <RefreshCw aria-hidden="true" />
            Changer
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-9 cursor-pointer gap-1.5 px-3"
            onClick={retirer}
          >
            <X aria-hidden="true" />
            Retirer
          </Button>
        </div>
      )}

      {/* Annoncé dès qu'il apparaît : une photo refusée l'est après le choix. */}
      <div aria-live="polite">
        {erreur && (
          <p id={idErreur} className="flex gap-1.5 text-sm text-destructive">
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {erreur}
          </p>
        )}
      </div>
    </div>
  );
}

// Dessin de la clé dans le cadrage attendu : à plat, ou vue de profil.
function SilhouetteCle({
  vue,
  className,
}: {
  vue: VueCle;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 160 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      {vue === "face" ? (
        <>
          <circle cx="30" cy="32" r="21" />
          <circle cx="19" cy="32" r="5" />
          <path d="M50 24h14l4-4 5 7 5-7 5 6 5-5 5 6 5-7 5 6 5-4 5 5 5-6 5 5 5-3h8l12 9-4 7H50" />
          <path d="M60 33h78" strokeWidth="1.5" />
        </>
      ) : (
        <path d="M13 28h38a2 2 0 0 1 2 2v1h93l8 3-8 3H53v1a2 2 0 0 1-2 2H13a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4Z" />
      )}
    </svg>
  );
}
