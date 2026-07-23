import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Minus, Plus, X, KeyRound } from "lucide-react";
import type { CleBrevetee } from "@/lib/types/catalogue";

type CartItemProps = {
  cle: CleBrevetee;
  quantite: number;
  onQuantiteChange: (reference: string, quantite: number) => void;
  onSupprimer: (reference: string) => void;
};

export function CartItem({
  cle,
  quantite,
  onQuantiteChange,
  onSupprimer,
}: CartItemProps) {
  return (
    <div className="relative flex gap-3 border-b py-3">
      {/* Bouton supprimer */}
      <button
        onClick={() => onSupprimer(cle.reference)}
        className="absolute right-0 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Retirer du panier"
      >
        <X className="size-4" />
      </button>

      {/* Image miniature */}
      <div className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {cle.image &&
        (cle.image.startsWith("/") || cle.image.startsWith("http")) ? (
          <Image
            src={cle.image}
            alt={`${cle.marquePrincipale} ${cle.modele}`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <KeyRound className="size-6 text-muted-foreground/40" />
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col gap-1 pr-6">
        <h4 className="text-sm font-semibold leading-tight">
          {cle.marquePrincipale} {cle.modele}
        </h4>
        {cle.marqueAlternative && (
          <p className="text-xs text-muted-foreground">
            {cle.marqueAlternative}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-1">
          {/* Sélecteur de quantité */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() =>
                onQuantiteChange(cle.reference, Math.max(1, quantite - 1))
              }
              disabled={quantite <= 1}
            >
              <Minus className="size-3" />
            </Button>
            <span className="w-6 text-center text-sm">{quantite}</span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => onQuantiteChange(cle.reference, quantite + 1)}
            >
              <Plus className="size-3" />
            </Button>
          </div>

          <span className="text-sm font-semibold text-primary">
            {(cle.prix * quantite).toFixed(2)} €
          </span>
        </div>
      </div>
    </div>
  );
}
