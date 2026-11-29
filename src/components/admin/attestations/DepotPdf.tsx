"use client";

import {
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type DragEvent,
  type Ref,
} from "react";
import { FileText, FileUp, LoaderCircle, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { formaterTaille } from "@/lib/admin/affichageAttestations";
import { TAILLE_MAX_MO } from "@/lib/fichiers/limites";
import { preparerFichier } from "@/lib/fichiers/preparerFichier";
import { cn } from "@/lib/utils";

type Props = {
  titre: string;
  facultatif?: boolean;
  fichier: File | null;
  onFichier: (fichier: File | null) => void;
  // Erreur venue du formulaire (fichier manquant au moment d'enregistrer)
  erreur?: string;
  desactive?: boolean;
  ref?: Ref<HTMLInputElement>;
};

function estPdf(fichier: File) {
  return fichier.type === "application/pdf" || /\.pdf$/i.test(fichier.name);
}

// Le champ du PDF : on le glisse dans la zone ou on le choisit. Le vrai champ
// de fichier reste dans la page (invisible) : Tab l'atteint, Espace ou Entrée
// ouvre le sélecteur, et le contour de focus s'affiche sur la zone.
export function DepotPdf({
  titre,
  facultatif = false,
  fichier,
  onFichier,
  erreur,
  desactive = false,
  ref,
}: Props) {
  const id = useId();
  const [survol, setSurvol] = useState(false);
  const [verification, setVerification] = useState(false);
  const [erreurFichier, setErreurFichier] = useState<string | null>(null);
  const message = erreurFichier ?? erreur;

  // Un PDF lâché à côté de la zone ne doit pas remplacer la page par le document
  useEffect(() => {
    const ignorer = (evenement: globalThis.DragEvent) => {
      if (evenement.dataTransfer?.types.includes("Files"))
        evenement.preventDefault();
    };
    window.addEventListener("dragover", ignorer);
    window.addEventListener("drop", ignorer);
    return () => {
      window.removeEventListener("dragover", ignorer);
      window.removeEventListener("drop", ignorer);
    };
  }, []);

  async function examiner(brut: File | undefined) {
    if (!brut) return;
    setErreurFichier(null);
    if (!estPdf(brut)) {
      setErreurFichier(
        `« ${brut.name} » n'est pas un PDF. Choisissez un fichier PDF.`,
      );
      return;
    }
    setVerification(true);
    try {
      // Certains systèmes ne donnent pas de type au fichier : on le précise
      const pdf =
        brut.type === "application/pdf"
          ? brut
          : new File([brut], brut.name, { type: "application/pdf" });
      const resultat = await preparerFichier(pdf);
      if (resultat.ok) onFichier(resultat.fichier);
      else setErreurFichier(resultat.message);
    } finally {
      setVerification(false);
    }
  }

  function choisir(evenement: ChangeEvent<HTMLInputElement>) {
    const champ = evenement.currentTarget;
    void examiner(champ.files?.[0]);
    // Rechoisir le même fichier doit relancer la vérification
    champ.value = "";
  }

  function survoler(evenement: DragEvent<HTMLDivElement>) {
    if (desactive || !evenement.dataTransfer.types.includes("Files")) return;
    evenement.preventDefault();
    evenement.dataTransfer.dropEffect = "copy";
    setSurvol(true);
  }

  function quitter(evenement: DragEvent<HTMLDivElement>) {
    // Passer d'un élément à l'autre dans la zone n'est pas en sortir
    if (
      !evenement.currentTarget.contains(evenement.relatedTarget as Node | null)
    )
      setSurvol(false);
  }

  function deposer(evenement: DragEvent<HTMLDivElement>) {
    evenement.preventDefault();
    setSurvol(false);
    if (!desactive) void examiner(evenement.dataTransfer.files[0]);
  }

  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;

  return (
    <div className="flex flex-col gap-2">
      <p id={`${id}-titre`} className="text-sm font-medium">
        {titre}
        {facultatif ? (
          <span className="font-normal text-muted-foreground">
            {" "}
            (facultatif)
          </span>
        ) : null}
      </p>
      <input
        ref={ref}
        id={id}
        type="file"
        accept="application/pdf,.pdf"
        aria-labelledby={`${id}-titre`}
        aria-describedby={message ? `${idAide} ${idErreur}` : idAide}
        aria-invalid={message ? true : undefined}
        disabled={desactive}
        onChange={choisir}
        className="peer sr-only"
      />
      <div
        onDragEnter={survoler}
        onDragOver={survoler}
        onDragLeave={quitter}
        onDrop={deposer}
        className={cn(
          "rounded-lg transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          desactive && "pointer-events-none opacity-60",
        )}
      >
        {fichier ? (
          <div
            className={cn(
              "flex items-center gap-3 rounded-lg border bg-card p-3",
              survol && "border-primary bg-primary/5",
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <FileText className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{fichier.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {formaterTaille(fichier.size)}
              </p>
            </div>
            <label
              htmlFor={id}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "cursor-pointer",
              )}
            >
              Changer
            </label>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onFichier(null)}
            >
              <X aria-hidden="true" />
              <span className="sr-only">Retirer {fichier.name}</span>
            </Button>
          </div>
        ) : (
          <label
            htmlFor={id}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed border-muted-foreground/35 px-4 py-6 text-center transition-colors hover:border-primary/60 hover:bg-primary/5",
              survol && "border-primary bg-primary/5",
              message && !survol && "border-destructive/60",
            )}
          >
            {verification ? (
              <LoaderCircle
                className="size-5 text-muted-foreground motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <FileUp
                className="size-5 text-muted-foreground"
                aria-hidden="true"
              />
            )}
            <span>
              {verification ? (
                "Vérification du fichier…"
              ) : (
                <>
                  {/* Sur un écran tactile, on ne glisse pas de fichier */}
                  <span className="pointer-coarse:hidden">
                    Glissez le PDF ici ou{" "}
                    <span className="font-medium text-primary underline underline-offset-4">
                      choisissez un fichier
                    </span>
                  </span>
                  <span className="hidden font-medium text-primary underline underline-offset-4 pointer-coarse:inline">
                    Choisissez le PDF
                  </span>
                </>
              )}
            </span>
          </label>
        )}
      </div>
      <div>
        <p id={idAide} className="text-xs text-muted-foreground">
          PDF, {TAILLE_MAX_MO}&nbsp;Mo maximum
        </p>
        {/* Toujours présent, même vide : un message qui apparaît y est annoncé */}
        <p
          id={idErreur}
          aria-live="polite"
          className="text-sm text-destructive not-empty:mt-1"
        >
          {message}
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {fichier
          ? `Fichier choisi : ${fichier.name}, ${formaterTaille(fichier.size)}.`
          : ""}
      </p>
    </div>
  );
}
