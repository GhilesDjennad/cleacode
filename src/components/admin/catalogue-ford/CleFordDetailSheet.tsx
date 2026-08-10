"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Car, Trash2, Pencil, Save, X } from "lucide-react";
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
import type { CleFord } from "@/lib/types/cle-ford";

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

  useEffect(() => {
    if (!cleFord || estNouvelle) return;
    onVerifierUtilisation(cleFord.id).then(setNbCommandes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleFord]);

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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col sm:max-w-xl"
        showCloseButton={false}
      >
        <SheetHeader className="items-center justify-center bg-primary py-4 text-center">
          <SheetTitle className="text-primary-foreground">
            {estNouvelle
              ? "Ajouter une clé FORD"
              : modeEdition
                ? "Modifier la clé FORD"
                : "Détail de la clé FORD"}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          {/* Image */}
          {!modeEdition && (
            <div className="relative aspect-square w-full overflow-hidden rounded-md bg-muted">
              {brouillon.image &&
              (brouillon.image.startsWith("/") ||
                brouillon.image.startsWith("http")) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brouillon.image}
                  alt={brouillon.referenceCleacode}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Car className="size-12 text-muted-foreground/40" />
                </div>
              )}
            </div>
          )}
          {modeEdition && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="image">Photo</Label>
              <p className="text-xs text-muted-foreground">
                JPEG ou PNG - 10 Mo maximum
              </p>
              <Input
                id="image"
                type="file"
                accept=".jpg,.jpeg,.png"
                className="cursor-pointer"
              />
            </div>
          )}

          {/* Référence Cleacode */}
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

          {/* Références Ford */}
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

          {/* Prix */}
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

          {!modeEdition && nbCommandes > 0 && (
            <>
              <Separator />
              <p className="text-xs text-muted-foreground">
                Cette clé a été commandée {nbCommandes} fois.
              </p>
            </>
          )}
        </div>

        <div className="border-t p-4">
          {modeEdition ? (
            <div className="flex gap-2">
              <motion.div
                className="flex-1"
                whileHover={
                  !enregistrementEnCours ? { scale: 1.02 } : undefined
                }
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
                whileHover={
                  !enregistrementEnCours ? { scale: 1.02 } : undefined
                }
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
                    <Save className="size-4" />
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
                  <Pencil className="size-4" />
                  Modifier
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
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Supprimer cette clé FORD ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {nbCommandes > 0 ? (
                        <>
                          Cette clé a été commandée{" "}
                          <strong>{nbCommandes} fois</strong>. La supprimer ne
                          modifiera pas les commandes déjà passées (elles
                          conservent leurs propres données), mais elle ne sera
                          plus disponible pour de nouvelles commandes. Continuer
                          ?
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
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <AlertDialogCancel className="cursor-pointer">
                        <X className="size-4" />
                        Annuler
                      </AlertDialogCancel>
                    </motion.div>
                    <motion.div
                      whileHover={
                        !suppressionEnCours ? { scale: 1.03 } : undefined
                      }
                      whileTap={
                        !suppressionEnCours ? { scale: 0.97 } : undefined
                      }
                    >
                      <AlertDialogAction
                        className="cursor-pointer bg-destructive text-white hover:bg-destructive/90"
                        disabled={suppressionEnCours}
                        onClick={(e) => {
                          e.preventDefault();
                          handleConfirmerSuppression();
                        }}
                      >
                        {suppressionEnCours ? (
                          <Spinner className="size-4" />
                        ) : (
                          <Trash2 className="size-4" />
                        )}
                        Supprimer
                      </AlertDialogAction>
                    </motion.div>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
