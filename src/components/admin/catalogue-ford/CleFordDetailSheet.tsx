"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Car,
  Trash2,
  Pencil,
  Save,
  X,
  Maximize2,
  Minimize2,
  RotateCw,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { MessageErreur } from "@/components/commun/MessageErreur";
import type { CleFord } from "@/lib/types/cle-ford";
import { ImageCropperDialog } from "@/components/admin/ImageCropperDialog";

type Erreurs = Partial<
  Record<"referenceCleacode" | "referencesFord" | "prix", string>
>;

type CleFordDetailSheetProps = {
  cleFord: CleFord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (cleFord: CleFord, estNouvelle: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onVerifierUtilisation: (id: string) => Promise<number>;
};

export function CleFordDetailSheet({
  cleFord,
  open,
  onOpenChange,
  onSave,
  onDelete,
  onVerifierUtilisation,
}: CleFordDetailSheetProps) {
  const [modeEdition, setModeEdition] = useState(cleFord?.id === "");
  const [brouillon, setBrouillon] = useState<CleFord | null>(cleFord);
  const [estNouvelle] = useState(() => cleFord?.id === "");
  const [referencesFordTexte, setReferencesFordTexte] = useState(
    cleFord?.referencesFord.join("\n") ?? "",
  );
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [nbCommandes, setNbCommandes] = useState(0);
  const [verificationEchouee, setVerificationEchouee] = useState(false);
  const [elargi, setElargi] = useState(false);

  const [fichierOriginal, setFichierOriginal] = useState<File | undefined>();
  const [urlOriginale, setUrlOriginale] = useState<string | null>(null);
  const [imageRecadree, setImageRecadree] = useState<Blob | null>(null);
  const [apercuImage, setApercuImage] = useState<string | null>(null);
  const [dialogCropOuvert, setDialogCropOuvert] = useState(false);

  useEffect(() => {
    if (!cleFord || estNouvelle) return;
    onVerifierUtilisation(cleFord.id)
      .then((nb) => {
        setNbCommandes(nb);
        setVerificationEchouee(false);
      })
      .catch(() => {
        setNbCommandes(0);
        setVerificationEchouee(true);
      }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleFord]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'agrandissement et l'image ne doivent pas persister d'une clé à l'autre
    setElargi(false);
    setFichierOriginal(undefined);
    setImageRecadree(null);
  }, [open, cleFord]);

  useEffect(() => {
    if (!fichierOriginal) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUrlOriginale(null);
      return;
    }
    const url = URL.createObjectURL(fichierOriginal);
    setUrlOriginale(url);
    return () => URL.revokeObjectURL(url);
  }, [fichierOriginal]);

  useEffect(() => {
    if (!imageRecadree) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setApercuImage(null);
      return;
    }
    const url = URL.createObjectURL(imageRecadree);
    setApercuImage(url);
    return () => URL.revokeObjectURL(url);
  }, [imageRecadree]);

  if (!cleFord || !brouillon) return null;

  function valider(): boolean {
    if (!brouillon) return false;
    const nouvellesErreurs: Erreurs = {};

    if (brouillon.referenceCleacode.trim() === "") {
      nouvellesErreurs.referenceCleacode =
        "La référence Cleacode est obligatoire.";
    }
    if (referencesFordTexte.trim() === "") {
      nouvellesErreurs.referencesFord =
        "Au moins une référence Ford est obligatoire.";
    }
    if (!brouillon.prix || brouillon.prix <= 0) {
      nouvellesErreurs.prix = "Le prix doit être supérieur à 0.";
    }

    setErreurs(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  async function handleSave() {
    if (!brouillon) return;
    if (!valider()) return;

    setEnregistrementEnCours(true);
    try {
      const referencesFord = referencesFordTexte
        .split("\n")
        .map((r) => r.trim())
        .filter((r) => r !== "");

      await onSave({ ...brouillon, referencesFord }, estNouvelle);
      onOpenChange(false);
    } finally {
      setEnregistrementEnCours(false);
    }
  }

  async function handleConfirmerSuppression() {
    setSuppressionEnCours(true);
    try {
      await onDelete(cleFord!.id);
      onOpenChange(false);
    } finally {
      setSuppressionEnCours(false);
    }
  }

  const photoExistante =
    !!brouillon.image &&
    (brouillon.image.startsWith("/") || brouillon.image.startsWith("http"));

  const imageBloc = (
    <>
      {!modeEdition && (
        <div className="relative aspect-square w-full overflow-hidden rounded-md border bg-white">
          {" "}
          {photoExistante ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brouillon.image}
              alt={brouillon.referenceCleacode}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Car
                className="size-12 text-muted-foreground/40"
                aria-hidden="true"
              />{" "}
            </div>
          )}
        </div>
      )}
      {modeEdition && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="image">Photo</Label>

          {apercuImage ? (
            <div className="flex items-center gap-3 rounded-lg border p-2">
              <div className="relative aspect-square size-20 shrink-0 overflow-hidden rounded-md border bg-white">
                {" "}
                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local via URL.createObjectURL, non compatible avec l'optimisation next/image */}
                <img
                  src={apercuImage}
                  alt="Aperçu de la nouvelle photo"
                  className="h-full w-full object-cover"
                />
              </div>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => setDialogCropOuvert(true)}
                >
                  <RotateCw className="size-3.5" aria-hidden="true" /> Recadrer
                </Button>
              </motion.div>
            </div>
          ) : photoExistante ? (
            <div className="flex items-center gap-3 rounded-lg border p-2">
              <div className="relative aspect-square size-20 shrink-0 overflow-hidden rounded-md bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- photo déjà enregistrée, affichée telle quelle */}
                <img
                  src={brouillon.image}
                  alt={brouillon.referenceCleacode}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Photo actuelle — choisissez un fichier pour la remplacer.
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">JPEG ou PNG</p>
          )}

          <Input
            id="image"
            type="file"
            accept=".jpg,.jpeg,.png"
            className="cursor-pointer"
            onChange={(e) => {
              const fichier = e.target.files?.[0];
              if (!fichier) return;
              setFichierOriginal(fichier);
              setDialogCropOuvert(true);
            }}
          />
        </div>
      )}
    </>
  );

  const infosBloc = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="referenceCleacode">Référence Cleacode *</Label>
        {modeEdition ? (
          <>
            <Input
              id="referenceCleacode"
              value={brouillon.referenceCleacode}
              onChange={(e) =>
                setBrouillon({
                  ...brouillon,
                  referenceCleacode: e.target.value,
                })
              }
              aria-invalid={!!erreurs.referenceCleacode}
            />
            {erreurs.referenceCleacode && (
              <p className="text-xs text-destructive">
                {erreurs.referenceCleacode}
              </p>
            )}
          </>
        ) : (
          <Badge variant="outline" className="w-fit text-sm">
            {brouillon.referenceCleacode}
          </Badge>
        )}
      </div>

      {!modeEdition && <Separator />}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="referencesFord">
          Références Ford * (une par ligne)
        </Label>
        {modeEdition ? (
          <>
            <Textarea
              id="referencesFord"
              value={referencesFordTexte}
              onChange={(e) => setReferencesFordTexte(e.target.value)}
              rows={4}
              aria-invalid={!!erreurs.referencesFord}
            />
            {erreurs.referencesFord && (
              <p className="text-xs text-destructive">
                {erreurs.referencesFord}
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {brouillon.referencesFord.map((ref) => (
              <Badge key={ref} variant="secondary">
                {ref}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {!modeEdition && <Separator />}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="prix">Prix (€) *</Label>
        {modeEdition ? (
          <>
            <Input
              id="prix"
              type="number"
              step="0.01"
              value={brouillon.prix}
              onChange={(e) =>
                setBrouillon({
                  ...brouillon,
                  prix: Number(e.target.value),
                })
              }
              aria-invalid={!!erreurs.prix}
            />
            {erreurs.prix && (
              <p className="text-xs text-destructive">{erreurs.prix}</p>
            )}
          </>
        ) : (
          <p className="text-2xl font-bold text-primary">
            {brouillon.prix.toFixed(2)} €
          </p>
        )}
      </div>

      {verificationEchouee && (
        <MessageErreur message="Impossible de vérifier si cette clé a déjà été commandée." />
      )}

      {nbCommandes > 0 && (
        <>
          <Separator />
          <p className="text-xs text-muted-foreground">
            Cette clé a été commandée {nbCommandes} fois.
          </p>
        </>
      )}
    </div>
  );

  const boutonsAction = modeEdition ? (
    <div className="flex gap-2">
      <motion.div
        className="flex-1"
        whileHover={!enregistrementEnCours ? { scale: 1.02 } : undefined}
        whileTap={!enregistrementEnCours ? { scale: 0.98 } : undefined}
      >
        <Button
          variant="outline"
          className="w-full cursor-pointer"
          disabled={enregistrementEnCours}
          onClick={() => {
            if (estNouvelle) {
              onOpenChange(false);
            } else {
              setBrouillon(cleFord);
              setReferencesFordTexte(cleFord.referencesFord.join("\n"));
              setErreurs({});
              setModeEdition(false);
            }
          }}
        >
          <X className="size-4" />
          Annuler
        </Button>
      </motion.div>
      <motion.div
        className="flex-1"
        whileHover={!enregistrementEnCours ? { scale: 1.02 } : undefined}
        whileTap={!enregistrementEnCours ? { scale: 0.98 } : undefined}
      >
        <Button
          className="w-full cursor-pointer"
          onClick={handleSave}
          disabled={enregistrementEnCours}
        >
          {enregistrementEnCours ? (
            <Spinner className="size-4" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          Enregistrer
        </Button>
      </motion.div>
    </div>
  ) : (
    <div className="flex gap-2">
      <motion.div
        className="flex-1"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button
          className="w-full cursor-pointer"
          onClick={() => setModeEdition(true)}
        >
          <Pencil className="size-4" aria-hidden="true" /> Modifier
        </Button>
      </motion.div>

      <AlertDialog>
        <AlertDialogTrigger
          render={
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground"
            />
          }
        >
          <Trash2 className="size-4 text-destructive" aria-hidden="true" />{" "}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette clé FORD ?</AlertDialogTitle>
            <AlertDialogDescription>
              {nbCommandes > 0 ? (
                <>
                  Cette clé a été commandée <strong>{nbCommandes} fois</strong>.
                  La supprimer ne modifiera pas les commandes déjà passées
                  (elles conservent leurs propres données), mais elle ne sera
                  plus disponible pour de nouvelles commandes. Continuer ?
                </>
              ) : (
                <>
                  Cette action est irréversible. La clé{" "}
                  <strong>{brouillon.referenceCleacode}</strong> sera
                  définitivement supprimée du catalogue.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <AlertDialogCancel className="cursor-pointer">
                <X className="size-4" />
                Annuler
              </AlertDialogCancel>
            </motion.div>
            <motion.div
              whileHover={!suppressionEnCours ? { scale: 1.03 } : undefined}
              whileTap={!suppressionEnCours ? { scale: 0.97 } : undefined}
            >
              <AlertDialogAction
                className="cursor-pointer bg-destructive hover:bg-destructive/90"
                disabled={suppressionEnCours}
                onClick={(e) => {
                  e.preventDefault();
                  handleConfirmerSuppression();
                }}
              >
                {suppressionEnCours ? (
                  <Spinner className="size-4" />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
                Supprimer
              </AlertDialogAction>
            </motion.div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className={`flex w-full flex-col sm:!max-w-xl ${elargi ? "md:!max-w-4xl" : ""}`}
          showCloseButton={false}
        >
          <SheetHeader className="flex-row items-center justify-between bg-primary py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
                <Car
                  className="size-5 text-primary-foreground"
                  aria-hidden="true"
                />{" "}
              </div>
              <div className="flex min-w-0 flex-col">
                <SheetTitle className="truncate text-primary-foreground">
                  {estNouvelle
                    ? "Nouvelle clé FORD"
                    : cleFord.referenceCleacode}
                </SheetTitle>
                <p className="truncate text-sm text-primary-foreground/80">
                  {estNouvelle
                    ? "Ajout au catalogue"
                    : modeEdition
                      ? "Modification en cours"
                      : "Détail de la clé FORD"}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setElargi((v) => !v)}
                className="hidden cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground md:flex"
                aria-label={elargi ? "Réduire" : "Agrandir"}
              >
                {elargi ? (
                  <Minimize2 className="size-4" aria-hidden="true" />
                ) : (
                  <Minimize2 className="size-4" aria-hidden="true" />
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onOpenChange(false)}
                className="flex cursor-pointer items-center justify-center rounded-md p-2 text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
                aria-label="Fermer"
              >
                <X className="size-4" aria-hidden="true" />{" "}
              </motion.button>
            </div>
          </SheetHeader>

          {!elargi ? (
            // Mode normal — mise en page verticale classique, inchangée
            <>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
                {imageBloc}
                {infosBloc}
              </div>
              <div className="border-t p-4">{boutonsAction}</div>
            </>
          ) : (
            // Mode élargi — 2 colonnes : image à gauche, infos à droite
            <div className="flex flex-1 overflow-hidden">
              <div className="hidden w-2/5 flex-col overflow-y-auto px-4 py-4 md:flex">
                {imageBloc}
              </div>

              <Separator orientation="vertical" className="hidden md:block" />

              <div className="flex w-full flex-col overflow-y-auto md:w-3/5">
                <div className="flex-1 px-4 py-4">{infosBloc}</div>
                <div className="border-t p-4">{boutonsAction}</div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ImageCropperDialog
        open={dialogCropOuvert}
        onOpenChange={setDialogCropOuvert}
        imageSrc={urlOriginale}
        onValider={(blob) => setImageRecadree(blob)}
      />
    </>
  );
}
