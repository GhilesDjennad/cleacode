"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingCart, Car } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useCartFord, getLigneFordId } from "@/lib/ford/CartFordContext";
import { createClient } from "@/lib/supabase/client";

type CartFordSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CartFordSheet({ open, onOpenChange }: CartFordSheetProps) {
  const router = useRouter();
  const { lignes, modifierQuantite, supprimer, total, vider } = useCartFord();
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function handleValider() {
    setEnvoiEnCours(true);
    try {
      const supabase = createClient();

      const { data: client, error: erreurClient } = await supabase
        .from("clients")
        .select("id")
        .single();

      if (erreurClient || !client) {
        toast.error("Impossible de récupérer votre compte.");
        return;
      }

      const lignesDb = lignes.map((l) => ({
        cleFordId: l.produit.id,
        referenceCleacode: l.produit.referenceCleacode,
        referencesFord: l.produit.referencesFord,
        prix: l.produit.prix,
        quantite: l.quantite,
      }));

      const { error } = await supabase.from("commandes_ford").insert({
        client_id: client.id,
        lignes: lignesDb,
        total,
      });

      if (error) {
        toast.error("Erreur lors de l'envoi de la commande.");
        return;
      }

      toast.success("Commande envoyée avec succès.");
      vider();
      onOpenChange(false);
      router.refresh();
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="!w-[85%] sm:!max-w-sm">
        <SheetHeader className="border-b pb-4">
          <SheetTitle>Votre panier</SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col overflow-y-auto px-4">
          {lignes.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <ShoppingCart className="size-10 text-muted-foreground/40" />
              <p>Aucun article pour l&apos;instant.</p>
            </div>
          ) : (
            lignes.map((ligne) => {
              const ligneId = getLigneFordId(ligne);
              return (
                <div
                  key={ligneId}
                  className="relative flex gap-3 border-b py-4 pr-8"
                >
                  {/* Image miniature */}
                  <div className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                    {ligne.produit.image &&
                    (ligne.produit.image.startsWith("/") ||
                      ligne.produit.image.startsWith("http")) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ligne.produit.image}
                        alt={ligne.produit.titre || "Clé Ford"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Car className="size-6 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>

                  {/* Contenu */}
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-sm font-semibold leading-tight">
                      {ligne.produit.titre || "Clé Ford"}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          className="cursor-pointer"
                          onClick={() =>
                            modifierQuantite(
                              ligneId,
                              Math.max(1, ligne.quantite - 1),
                            )
                          }
                          disabled={ligne.quantite <= 1}
                        >
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-6 text-center text-sm">
                          {ligne.quantite}
                        </span>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          className="cursor-pointer"
                          onClick={() =>
                            modifierQuantite(ligneId, ligne.quantite + 1)
                          }
                        >
                          <Plus className="size-3" />
                        </Button>
                      </div>

                      <span className="text-sm font-semibold text-primary">
                        {(ligne.produit.prix * ligne.quantite).toFixed(2)} €
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => supprimer(ligneId)}
                    className="absolute right-0 top-4 cursor-pointer rounded-full p-1 text-destructive hover:bg-destructive/10"
                    aria-label="Retirer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              );
            })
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
              <Button
                className="w-full cursor-pointer"
                onClick={handleValider}
                disabled={envoiEnCours}
              >
                {envoiEnCours && <Spinner className="size-4" />}
                Valider la commande
              </Button>
            </motion.div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Aucun paiement en ligne - facturation mensuelle groupée.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
