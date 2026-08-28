"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Car, Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCartFord } from "@/lib/ford/CartFordContext";
import type { CleFord } from "@/lib/types/cle-ford";

type FicheCleFordClientProps = {
  cleFord: CleFord;
};

export function FicheCleFordClient({ cleFord }: FicheCleFordClientProps) {
  const [quantite, setQuantite] = useState(1);
  const { ajouter } = useCartFord();
  const router = useRouter();

  const prixTotal = cleFord.prix * quantite;

  function handleAjouter() {
    ajouter(cleFord, quantite);
    toast.success(`${cleFord.titre ?? "Clé"} ajoutée à la commande.`);
    router.push("/catalogue-ford");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image — placeholder pour l'instant */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border bg-white"
        >
          <Car className="size-24 text-muted-foreground/30" />
        </motion.div>

        {/* Infos */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col gap-6"
        >
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {cleFord.titre || "Clé Ford"}
            </h1>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-muted-foreground">
              Références Ford correspondantes
            </p>
            <div className="flex flex-wrap gap-2">
              {cleFord.referencesFord.map((ref) => (
                <span
                  key={ref}
                  className="rounded-full border px-3 py-1 text-sm"
                >
                  {ref}
                </span>
              ))}
            </div>
          </div>

          <p className="text-3xl font-bold text-primary">
            {cleFord.prix.toFixed(2)} €
          </p>

          <Separator />

          {/* Mini récapitulatif */}
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {cleFord.titre ?? "Clé"} × {quantite}
              </span>
              <span>{(cleFord.prix * quantite).toFixed(2)} €</span>
            </div>
            <Separator className="my-1" />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span className="text-primary">{prixTotal.toFixed(2)} €</span>
            </div>
          </div>

          {/* Quantité + Ajouter */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="outline"
                  size="icon"
                  className="cursor-pointer"
                  onClick={() => setQuantite((q) => Math.max(1, q - 1))}
                >
                  <Minus className="size-4" />
                </Button>
              </motion.div>
              <span className="w-8 text-center">{quantite}</span>
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="outline"
                  size="icon"
                  className="cursor-pointer"
                  onClick={() => setQuantite((q) => q + 1)}
                >
                  <Plus className="size-4" />
                </Button>
              </motion.div>
            </div>
            <motion.div
              className="flex-1"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                className="w-full cursor-pointer"
                size="lg"
                onClick={handleAjouter}
              >
                <ShoppingCart className="size-4" />
                Ajouter au panier
              </Button>
            </motion.div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Aucun paiement en ligne - facturation mensuelle groupée.
          </p>
        </motion.div>
      </div>
    </main>
  );
}
