"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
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
  const [estNouvelle] = useState(() => telecommande?.id === "");
  const [marque, setMarque] = useState(telecommande?.marque ?? "");
  const [original, setOriginal] = useState(telecommande?.original ?? "");
  const [frequenceMhz, setFrequenceMhz] = useState(
    telecommande?.frequenceMhz?.toString() ?? "",
  );
  const [nombreBoutons, setNombreBoutons] = useState(
    telecommande?.nombreBoutons?.toString() ?? "",
  );
  const [prix, setPrix] = useState(telecommande?.prix?.toString() ?? "55");
  const [image, setImage] = useState(telecommande?.image ?? "");
  const [enregistrement, setEnregistrement] = useState(false);
  const [suppression, setSuppression] = useState(false);

  if (!telecommande) return null;

  const valide = marque.trim() !== "" && original.trim() !== "";

  async function handleEnregistrer() {
    setEnregistrement(true);
    await onSave(
      {
        id: telecommande!.id,
        marque: marque.trim(),
        original: original.trim(),
        frequenceMhz: frequenceMhz ? Number(frequenceMhz) : undefined,
        nombreBoutons: nombreBoutons ? Number(nombreBoutons) : undefined,
        prix: Number(prix),
        image: image.trim() || undefined,
      },
      estNouvelle,
    );
    setEnregistrement(false);
  }

  async function handleSupprimer() {
    setSuppression(true);
    await onDelete(telecommande!.id);
    setSuppression(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>
            {estNouvelle ? "Nouvelle télécommande" : `${marque} ${original}`}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="marque">Marque *</Label>
            <Input
              id="marque"
              value={marque}
              onChange={(e) => setMarque(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="original">Originale *</Label>
            <Input
              id="original"
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="frequence">Fréquence (MHz)</Label>
              <Input
                id="frequence"
                type="number"
                step="0.001"
                value={frequenceMhz}
                onChange={(e) => setFrequenceMhz(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="boutons">Nombre de boutons</Label>
              <Input
                id="boutons"
                type="number"
                value={nombreBoutons}
                onChange={(e) => setNombreBoutons(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prix">Prix (€) *</Label>
            <Input
              id="prix"
              type="number"
              step="0.01"
              value={prix}
              onChange={(e) => setPrix(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="image">Image (chemin ou URL)</Label>
            <Input
              id="image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>
        </div>

        <SheetFooter className="flex-row justify-between">
          {!estNouvelle ? (
            <AlertDialog>
              <AlertDialogTrigger
                render={<Button variant="destructive" size="icon" />}
              >
                <Trash2 className="size-4" />
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Supprimer cette télécommande ?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action est irréversible.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSupprimer}>
                    {suppression && <Spinner className="size-4" />}
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <div />
          )}
          <Button
            onClick={handleEnregistrer}
            disabled={!valide || enregistrement}
          >
            {enregistrement && <Spinner className="size-4" />}
            Enregistrer
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
