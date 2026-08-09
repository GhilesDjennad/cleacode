"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { buttonVariants } from "@/components/ui/button";
import { CartItem } from "@/components/catalogue/CartItem";
import { useCart, getLigneId } from "@/lib/catalogue/CartContext";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";

type CartSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CartSheet({ open, onOpenChange }: CartSheetProps) {
  const { lignes, modifierQuantite, supprimer, total } = useCart();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="!w-[85%] sm:!max-w-sm"
      >
        <SheetHeader className="border-b pb-4">
          <SheetTitle>Votre panier</SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col overflow-y-auto px-4">
          {lignes.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <ShoppingCart className="size-10 text-muted-foreground/40" />
              <p>Votre panier est vide.</p>
            </div>
          ) : (
            lignes.map((ligne) => (
              <CartItem
                key={getLigneId(ligne)}
                ligne={ligne}
                onQuantiteChange={modifierQuantite}
                onSupprimer={supprimer}
              />
            ))
          )}
        </div>

        {lignes.length > 0 && (
          <div className="border-t px-4 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-bold text-primary">
                {total.toFixed(2)} €
              </span>
            </div>
            <Link
              href="/commande"
              className={buttonVariants({ className: "w-full" })}
              onClick={() => onOpenChange(false)}
            >
              Valider la commande
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
