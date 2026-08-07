"use client";

import { FileStack } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { CommandeFord, FactureFord } from "@/lib/types/commande-ford";

type FactureDetailSheetProps = {
  facture: FactureFord | null;
  commandes: CommandeFord[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function FactureDetailSheet({
  facture,
  commandes,
  open,
  onOpenChange,
}: FactureDetailSheetProps) {
  if (!facture) return null;

  const commandesLiees = commandes.filter((c) => c.factureId === facture.id);
  const toutesLesLignes = commandesLiees.flatMap((c) => c.lignes);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
        <SheetHeader className="gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <FileStack className="size-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <SheetTitle className="flex items-center gap-2">
                {facture.nomSociete || `Client ${facture.numeroClient}`}
                <Badge variant="secondary">{facture.periode}</Badge>
              </SheetTitle>
              <p className="text-sm text-muted-foreground">
                N° client {facture.numeroClient}
              </p>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <div className="flex flex-col gap-2">
            {toutesLesLignes.map((ligne, index) => (
              <div
                key={`${ligne.cleFordId}-${index}`}
                className="flex items-center justify-between text-sm"
              >
                <div>
                  <p className="font-medium">{ligne.referenceCleacode}</p>
                  <p className="text-xs text-muted-foreground">
                    {ligne.quantite} × {ligne.prix.toFixed(2)} €
                  </p>
                </div>
                <span className="font-semibold">
                  {(ligne.prix * ligne.quantite).toFixed(2)} €
                </span>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="font-semibold">Total de la facture</span>
            <span className="text-xl font-bold text-primary">
              {facture.montantTotal.toFixed(2)} €
            </span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
