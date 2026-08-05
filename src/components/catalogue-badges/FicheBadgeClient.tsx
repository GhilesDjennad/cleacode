"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Nfc, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/catalogue/CartContext";
import type { Badge } from "@/lib/types/badge";

type FicheBadgeClientProps = {
  badge: Badge;
};

export function FicheBadgeClient({ badge }: FicheBadgeClientProps) {
  const [quantite, setQuantite] = useState(1);
  const { ajouterBadge } = useCart();
  const router = useRouter();

  const prixTotal = badge.prix * quantite;

  function handleAjouter() {
    ajouterBadge(badge, quantite);
    toast.success(`${badge.marque} a été ajouté au panier.`);
    router.push("/reproduction-telecommandes/catalogue-badges");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image — placeholder pour l'instant */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-muted">
          <Nfc className="size-24 text-muted-foreground/30" />
        </div>

        {/* Infos */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">{badge.marque}</h1>
            {badge.popularite && (
              <p className="text-sm text-muted-foreground">
                {badge.popularite}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            {badge.frequence && (
              <span className="rounded-full border px-3 py-1">
                {badge.frequence}
              </span>
            )}
            {badge.couleur && (
              <span className="rounded-full border px-3 py-1">
                {badge.couleur}
              </span>
            )}
          </div>

          <p className="text-3xl font-bold text-primary">
            {badge.prix.toFixed(2)} €
          </p>

          <Separator />

          {badge.copieInfo && (
            <p className="whitespace-pre-line text-sm text-muted-foreground">
              {badge.copieInfo}
            </p>
          )}

          <Separator />

          {/* Mini récapitulatif */}
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {badge.marque} × {quantite}
              </span>
              <span>{(badge.prix * quantite).toFixed(2)} €</span>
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
              Ajouter au panier : {prixTotal.toFixed(2)} €
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
