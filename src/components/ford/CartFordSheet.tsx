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
  SheetClose,
} from "@/components/ui/sheet";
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
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingCart, Car, Check, X } from "lucide-react";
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
                className="flex size-8 cursor-pointer items-center justify-center rounded-md text-primary-foreground hover:bg-primary-foreground/10 sm:hidden"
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
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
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
                        </motion.div>
                        <span className="w-6 text-center text-sm">
                          {ligne.quantite}
                        </span>
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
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
                        </motion.div>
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

            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <motion.button
                    whileHover={!envoiEnCours ? { scale: 1.02 } : undefined}
                    whileTap={!envoiEnCours ? { scale: 0.98 } : undefined}
                    disabled={envoiEnCours}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                }
              >
                {envoiEnCours ? (
                  <Spinner className="size-4" />
                ) : (
                  <Check className="size-4" />
                )}
                Valider la commande
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Confirmer cette commande ?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette commande de <strong>{total.toFixed(2)} €</strong> sera
                    envoyée directement, sans paiement en ligne. Elle sera
                    incluse dans votre prochaine facturation mensuelle groupée.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <AlertDialogCancel className="cursor-pointer">
                      <X className="size-4" />
                      Annuler
                    </AlertDialogCancel>
                  </motion.div>
                  <motion.div
                    whileHover={!envoiEnCours ? { scale: 1.03 } : undefined}
                    whileTap={!envoiEnCours ? { scale: 0.97 } : undefined}
                  >
                    <AlertDialogAction
                      className="cursor-pointer"
                      disabled={envoiEnCours}
                      onClick={(e) => {
                        e.preventDefault();
                        handleValider();
                      }}
                    >
                      {envoiEnCours ? (
                        <Spinner className="size-4" />
                      ) : (
                        <Check className="size-4" />
                      )}
                      Confirmer la commande
                    </AlertDialogAction>
                  </motion.div>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <p className="mt-2 text-center text-xs text-muted-foreground">
              Aucun paiement en ligne - facturation mensuelle groupée.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
