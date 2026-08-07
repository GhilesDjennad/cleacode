"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Car, Minus, Plus } from "lucide-react";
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
    toast.success(`${cleFord.referenceCleacode} a été ajoutée à la commande.`);
    router.push("/catalogue-ford");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image — placeholder pour l'instant */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-muted">
          <Car className="size-24 text-muted-foreground/30" />
        </div>

        {/* Infos */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {cleFord.referenceCleacode}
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
                {cleFord.referenceCleacode} × {quantite}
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
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantite((q) => Math.max(1, q - 1))}
              >
                <Minus className="size-4" />
              </Button>
              <span className="w-8 text-center">{quantite}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantite((q) => q + 1)}
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <Button className="flex-1" size="lg" onClick={handleAjouter}>
              Ajouter à la commande
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Aucun paiement en ligne - facturation mensuelle groupée.
          </p>
        </div>
      </div>
    </main>
  );
}
