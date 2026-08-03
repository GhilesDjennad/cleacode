"use client";

import { useState } from "react";
import { Radio } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import type { Telecommande } from "@/lib/types/telecommande";

type Erreurs = Partial<Record<"marque" | "original" | "prix", string>>;

type TelecommandeDetailSheetProps = {
  telecommande: Telecommande | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (telecommande: Telecommande, estNouvelle: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function TelecommandeDetailSheet({
  telecommande,
  open,
  onOpenChange,
  onSave,
  onDelete,
}: TelecommandeDetailSheetProps) {
  const [modeEdition, setModeEdition] = useState(telecommande?.id === "");
  const [brouillon, setBrouillon] = useState<Telecommande | null>(telecommande);
  const [estNouvelle] = useState(() => telecommande?.id === "");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  if (!telecommande || !brouillon) return null;

  function valider(): boolean {
    if (!brouillon) return false;
    const nouvellesErreurs: Erreurs = {};

    if (brouillon.marque.trim() === "") {
      nouvellesErreurs.marque = "La marque est obligatoire.";
    }
    if (brouillon.original.trim() === "") {
      nouvellesErreurs.original = "L'originale est obligatoire.";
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
      await onSave(brouillon, estNouvelle);
      onOpenChange(false);
    } finally {
      setEnregistrementEnCours(false);
    }
  }

  async function handleConfirmerSuppression() {
    setSuppressionEnCours(true);
    try {
      await onDelete(telecommande!.id);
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
              ? "Ajouter une télécommande"
              : modeEdition
                ? "Modifier la télécommande"
                : "Détail de la télécommande"}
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
                  alt={brouillon.marque}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Radio className="size-12 text-muted-foreground/40" />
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

          {/* Marque */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="marque">Marque *</Label>
            {modeEdition ? (
              <>
                <Input
                  id="marque"
                  value={brouillon.marque}
                  onChange={(e) =>
                    setBrouillon({ ...brouillon, marque: e.target.value })
                  }
                  aria-invalid={!!erreurs.marque}
                />
                {erreurs.marque && (
                  <p className="text-xs text-destructive">{erreurs.marque}</p>
                )}
              </>
            ) : (
              <p className="text-sm">{brouillon.marque}</p>
            )}
          </div>

          {/* Originale */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="original">Originale *</Label>
            {modeEdition ? (
              <>
                <Input
                  id="original"
                  value={brouillon.original}
                  onChange={(e) =>
                    setBrouillon({ ...brouillon, original: e.target.value })
                  }
                  aria-invalid={!!erreurs.original}
                />
                {erreurs.original && (
                  <p className="text-xs text-destructive">{erreurs.original}</p>
                )}
              </>
            ) : (
              <p className="text-sm">{brouillon.original}</p>
            )}
          </div>

          {/* Fréquence */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="frequence">Fréquence (MHz)</Label>
            {modeEdition ? (
              <Input
                id="frequence"
                type="number"
                step="0.001"
                value={brouillon.frequenceMhz ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    frequenceMhz: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  })
                }
              />
            ) : (
              <p className="text-sm">
                {brouillon.frequenceMhz != null
                  ? `${brouillon.frequenceMhz} MHz`
                  : "—"}
              </p>
            )}
          </div>

          {/* Nombre de boutons */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="boutons">Nombre de boutons</Label>
            {modeEdition ? (
              <Input
                id="boutons"
                type="number"
                value={brouillon.nombreBoutons ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    nombreBoutons: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  })
                }
              />
            ) : (
              <p className="text-sm">{brouillon.nombreBoutons ?? "—"}</p>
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
                    setBrouillon(telecommande);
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
                      Supprimer cette télécommande ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible. La télécommande{" "}
                      <strong>
                        {brouillon.marque} {brouillon.original}
                      </strong>{" "}
                      sera définitivement supprimée du catalogue.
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
