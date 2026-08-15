"use client";

import { Car, FileStack } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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

  const commandesLiees = commandes
    .filter((c) => c.factureId === facture.id)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col sm:max-w-xl"
        showCloseButton={false}
      >
        <SheetHeader className="bg-primary py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10">
              <FileStack className="size-5 text-primary-foreground" />
            </div>
            <div className="flex min-w-0 flex-col">
              <SheetTitle className="truncate text-primary-foreground">
                {facture.nomSociete || `Client ${facture.numeroClient}`}
              </SheetTitle>
              <p className="truncate text-sm text-primary-foreground/80">
                N° client {facture.numeroClient} · {facture.periode}
              </p>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Commandes de cette facture
            </h3>

            {commandesLiees.map((commande) => (
              <div
                key={commande.id}
                className="flex flex-col gap-3 rounded-lg border p-3"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  Commande du{" "}
                  {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
                </p>

                <div className="flex flex-col gap-3">
                  {commande.lignes.map((ligne, i) => (
                    <div
                      key={`${ligne.cleFordId}-${i}`}
                      className="flex items-center gap-3"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                        <Car className="size-5 text-muted-foreground/40" />
                      </div>
                      <div className="flex flex-1 items-center justify-between text-sm">
                        <div>
                          <p className="font-medium">
                            {ligne.referenceCleacode}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {ligne.quantite} × {ligne.prix.toFixed(2)} €
                          </p>
                        </div>
                        <span className="font-semibold">
                          {(ligne.prix * ligne.quantite).toFixed(2)} €
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Sous-total commande
                  </span>
                  <span className="font-medium">
                    {commande.total.toFixed(2)} €
                  </span>
                </div>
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
