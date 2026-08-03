"use client";

import { useState } from "react";
import { Nfc, Trash2 } from "lucide-react";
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
import type { Badge } from "@/lib/types/badge";

type Erreurs = Partial<Record<"marque" | "prix", string>>;

type BadgeDetailSheetProps = {
  badge: Badge | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (badge: Badge, estNouvelle: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function BadgeDetailSheet({
  badge,
  open,
  onOpenChange,
  onSave,
  onDelete,
}: BadgeDetailSheetProps) {
  const [modeEdition, setModeEdition] = useState(badge?.id === "");
  const [brouillon, setBrouillon] = useState<Badge | null>(badge);
  const [estNouvelle] = useState(() => badge?.id === "");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  if (!badge || !brouillon) return null;

  function valider(): boolean {
    if (!brouillon) return false;
    const nouvellesErreurs: Erreurs = {};

    if (brouillon.marque.trim() === "") {
      nouvellesErreurs.marque = "La marque est obligatoire.";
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
      await onDelete(badge!.id);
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
              ? "Ajouter un badge"
              : modeEdition
                ? "Modifier le badge"
                : "Détail du badge"}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          {/* Image */}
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
                <Nfc className="size-12 text-muted-foreground/40" />
              </div>
            )}
          </div>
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

          {/* Popularité */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="popularite">Popularité</Label>
            {modeEdition ? (
              <Input
                id="popularite"
                value={brouillon.popularite ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    popularite: e.target.value || undefined,
                  })
                }
              />
            ) : (
              <p className="text-sm">{brouillon.popularite || "—"}</p>
            )}
          </div>

          {/* Fréquence */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="frequence">Fréquence</Label>
            {modeEdition ? (
              <Input
                id="frequence"
                value={brouillon.frequence ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    frequence: e.target.value || undefined,
                  })
                }
              />
            ) : (
              <p className="text-sm">{brouillon.frequence || "—"}</p>
            )}
          </div>

          {/* Couleur */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="couleur">Couleur</Label>
            {modeEdition ? (
              <Input
                id="couleur"
                value={brouillon.couleur ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    couleur: e.target.value || undefined,
                  })
                }
              />
            ) : (
              <p className="text-sm">{brouillon.couleur || "—"}</p>
            )}
          </div>

          {/* Copie info */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="copieInfo">Informations de copie</Label>
            {modeEdition ? (
              <Textarea
                id="copieInfo"
                value={brouillon.copieInfo ?? ""}
                onChange={(e) =>
                  setBrouillon({
                    ...brouillon,
                    copieInfo: e.target.value || undefined,
                  })
                }
                rows={4}
              />
            ) : (
              <p className="whitespace-pre-line text-sm">
                {brouillon.copieInfo || "—"}
              </p>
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
                    setBrouillon(badge);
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
                    <AlertDialogTitle>Supprimer ce badge ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible. Le badge{" "}
                      <strong>{brouillon.marque}</strong> sera définitivement
                      supprimé du catalogue.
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
