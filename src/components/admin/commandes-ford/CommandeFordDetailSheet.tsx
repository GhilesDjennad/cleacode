"use client";

import { ShoppingBag } from "lucide-react";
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
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
        {/* En-tête du Sheet — visuellement séparé du reste (bordure basse, fond
            personnalisable plus tard) */}
        <SheetHeader className="border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <ShoppingBag className="size-5 text-primary" />
            </div>
            <div className="flex min-w-0 flex-col">
              <SheetTitle className="truncate">
                {commande.nomSociete || `Client ${commande.numeroClient}`}
              </SheetTitle>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">
                  N° client {commande.numeroClient} ·{" "}
                  {new Date(commande.createdAt).toLocaleDateString("fr-FR")}
                </p>
                <Badge
                  variant={
                    commande.statut === "en_attente" ? "secondary" : "default"
                  }
                  className="shrink-0"
                >
                  {commande.statut === "en_attente" ? "En attente" : "Facturée"}
                </Badge>
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <div className="flex flex-col gap-2">
            {commande.lignes.map((ligne, i) => (
              <div
                key={`${ligne.cleFordId}-${i}`}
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
