"use client";

import { useState } from "react";
import { Car, Trash2 } from "lucide-react";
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
};

export function CleFordDetailSheet({
  cleFord,
  open,
  onOpenChange,
  onSave,
  onDelete,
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
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>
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
              <Input id="image" type="file" />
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
              <p className="text-sm font-medium">
                {brouillon.referenceCleacode}
              </p>
            )}
          </div>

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
              <ul className="list-inside list-disc text-sm">
                {brouillon.referencesFord.map((ref) => (
                  <li key={ref}>{ref}</li>
                ))}
              </ul>
            )}
          </div>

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
              <p className="text-sm">{brouillon.prix} €</p>
            )}
          </div>
        </div>

        <div className="border-t p-4">
          {modeEdition ? (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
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
                Annuler
              </Button>
              <Button
                className="flex-1"
                onClick={handleSave}
                disabled={enregistrementEnCours}
              >
                {enregistrementEnCours && <Spinner className="size-4" />}
                Enregistrer
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => setModeEdition(true)}>
                Modifier
              </Button>

              <AlertDialog>
                <AlertDialogTrigger
                  render={<Button variant="outline" size="icon" />}
                >
                  <Trash2 className="size-4 text-destructive" />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Supprimer cette clé FORD ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible. La clé{" "}
                      <strong>{brouillon.referenceCleacode}</strong> sera
                      définitivement supprimée du catalogue.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      disabled={suppressionEnCours}
                      onClick={(e) => {
                        e.preventDefault();
                        handleConfirmerSuppression();
                      }}
                    >
                      {suppressionEnCours && <Spinner className="size-4" />}
                      Supprimer
                    </AlertDialogAction>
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
