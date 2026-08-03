"use client";

import { useState } from "react";
import { Radio, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Telecommande } from "@/lib/types/telecommande";
import { useCart } from "@/lib/catalogue/CartContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const TELECOMMANDE_TEST: Telecommande = {
  id: "test",
  marque: "NICE",
  original: "ONE 433-4",
  frequenceMhz: 433.92,
  nombreBoutons: 4,
  prix: 55,
};

export default function FicheTelecommandePage() {
  const telecommande = TELECOMMANDE_TEST;

  const [quantite, setQuantite] = useState(1);
  const { ajouterTelecommande } = useCart();
  const router = useRouter();

  const prixTotal = telecommande.prix * quantite;

  function handleAjouter() {
    ajouterTelecommande(telecommande, quantite);
    toast.success(
      `${telecommande.marque} ${telecommande.original} a été ajoutée au panier.`,
    );
    router.push("/reproduction-telecommandes/catalogue");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-muted">
          <Radio className="size-24 text-muted-foreground/30" />
        </div>

        {/* Infos */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {telecommande.marque} {telecommande.original}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            {telecommande.frequenceMhz != null && (
              <span className="rounded-full border px-3 py-1">
                {telecommande.frequenceMhz} MHz
              </span>
            )}
            {telecommande.nombreBoutons != null && (
              <span className="rounded-full border px-3 py-1">
                {telecommande.nombreBoutons} boutons
              </span>
            )}
          </div>

          <p className="text-3xl font-bold text-primary">
            {telecommande.prix.toFixed(2)} €
          </p>

          <Separator />

          <p className="text-sm text-muted-foreground">
            Apportez-nous votre télécommande d&apos;origine pour que nous
            puissions procéder à la copie. Aucun document n&apos;est nécessaire
            pour cette commande.
          </p>

          <Separator />

          {/* Mini récapitulatif */}
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {telecommande.marque} {telecommande.original} × {quantite}
              </span>
              <span>{(telecommande.prix * quantite).toFixed(2)} €</span>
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
