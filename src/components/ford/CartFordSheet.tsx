"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Minus, Plus, X, ShoppingCart } from "lucide-react";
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
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Votre commande</SheetTitle>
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
                  className="relative flex items-start justify-between gap-4 border-b py-4 pr-8"
                >
                  <div className="flex-1">
                    <p className="text-sm font-semibold leading-tight">
                      {ligne.produit.referenceCleacode}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon-sm"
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
                        onClick={() =>
                          modifierQuantite(ligneId, ligne.quantite + 1)
                        }
                      >
                        <Plus className="size-3" />
                      </Button>
                    </div>
                  </div>
                  <span className="shrink-0 pt-0.5 text-sm font-semibold text-primary">
                    {(ligne.produit.prix * ligne.quantite).toFixed(2)} €
                  </span>
                  <button
                    onClick={() => supprimer(ligneId)}
                    className="absolute right-0 top-4 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Retirer"
                  >
                    <X className="size-4" />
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
            <Button
              className="w-full"
              onClick={handleValider}
              disabled={envoiEnCours}
            >
              {envoiEnCours && <Spinner className="size-4" />}
              Valider la commande
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Aucun paiement en ligne - facturation mensuelle groupée.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
