"use client";

import { Car, ShoppingBag } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { CommandeFord } from "@/lib/types/commande-ford";

type CommandeFordDetailSheetProps = {
  commande: CommandeFord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CommandeFordDetailSheet({
  commande,
  open,
  onOpenChange,
}: CommandeFordDetailSheetProps) {
  if (!commande) return null;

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
              <ShoppingBag className="size-5 text-primary-foreground" />
            </div>
            <div className="flex min-w-0 flex-col">
              <SheetTitle className="truncate text-primary-foreground">
                {commande.nomSociete || `Client ${commande.numeroClient}`}
              </SheetTitle>
              <p className="truncate text-sm text-primary-foreground/80">
                N° client {commande.numeroClient} ·{" "}
                {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Statut
            </h3>
            <Badge
              variant={
                commande.statut === "en_attente" ? "secondary" : "default"
              }
            >
              {commande.statut === "en_attente" ? "En attente" : "Facturée"}
            </Badge>
          </div>

          <Separator />

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-muted-foreground">
              Articles commandés
            </h3>
            {commande.lignes.map((ligne, i) => (
              <div
                key={`${ligne.cleFordId}-${i}`}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                  <Car className="size-5 text-muted-foreground/40" />
                </div>
                <div className="flex flex-1 items-center justify-between text-sm">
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
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-bold text-primary">
              {commande.total.toFixed(2)} €
            </span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
