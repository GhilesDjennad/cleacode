"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { buttonVariants } from "@/components/ui/button";
import { CartItem } from "@/components/catalogue/CartItem";
import { useCart, getLigneId } from "@/lib/catalogue/CartContext";
import { ShoppingCart, Check, X } from "lucide-react";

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
        showCloseButton={false}
      >
        <SheetHeader className="flex-row items-center justify-between bg-primary px-4 py-4 sm:justify-center">
          <SheetTitle className="text-primary-foreground">
            Votre panier
          </SheetTitle>
          <SheetClose
            render={
              <button
                type="button"
                className="flex size-8 cursor-pointer items-center justify-center rounded-md text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:hidden"
              />
            }
          >
            <X className="size-5" />
            <span className="sr-only">Fermer</span>
          </SheetClose>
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
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/commande"
                className={buttonVariants({
                  className: "w-full cursor-pointer",
                })}
                onClick={() => onOpenChange(false)}
              >
                <Check className="size-4" />
                Valider la commande
              </Link>
            </motion.div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
