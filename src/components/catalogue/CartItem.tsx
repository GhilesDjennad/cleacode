import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Minus, Plus, X, KeyRound, Radio, Nfc } from "lucide-react";
import {
  getLigneId,
  getLigneLibelle,
  getLigneImage,
  type CartLine,
} from "@/lib/catalogue/CartContext";

type CartItemProps = {
  ligne: CartLine;
  onQuantiteChange: (ligneId: string, quantite: number) => void;
  onSupprimer: (ligneId: string) => void;
};

const ICONE_PAR_TYPE = {
  cle: KeyRound,
  telecommande: Radio,
  badge: Nfc,
};

export function CartItem({
  ligne,
  onQuantiteChange,
  onSupprimer,
}: CartItemProps) {
  const ligneId = getLigneId(ligne);
  const libelle = getLigneLibelle(ligne);
  const image = getLigneImage(ligne);
  const { quantite, produit } = ligne;
  const Icone = ICONE_PAR_TYPE[ligne.type];

  // Sous-titre : seule une clé brevetée a une marque alternative
  const sousTitre =
    ligne.type === "cle" ? ligne.produit.marqueAlternative : undefined;

  return (
    <div className="relative flex gap-3 border-b py-3">
      {/* Bouton supprimer */}
      <button
        onClick={() => onSupprimer(ligneId)}
        className="absolute right-0 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Retirer du panier"
      >
        <X className="size-4" />
      </button>

      {/* Image miniature */}
      <div className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {image && (image.startsWith("/") || image.startsWith("http")) ? (
          <Image src={image} alt={libelle} fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icone className="size-6 text-muted-foreground/40" />
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col gap-1 pr-6">
        <h4 className="text-sm font-semibold leading-tight">{libelle}</h4>
        {sousTitre && (
          <p className="text-xs text-muted-foreground">{sousTitre}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-1">
          {/* Sélecteur de quantité */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() =>
                onQuantiteChange(ligneId, Math.max(1, quantite - 1))
              }
              disabled={quantite <= 1}
            >
              <Minus className="size-3" />
            </Button>
            <span className="w-6 text-center text-sm">{quantite}</span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => onQuantiteChange(ligneId, quantite + 1)}
            >
              <Plus className="size-3" />
            </Button>
          </div>

          <span className="text-sm font-semibold text-primary">
            {(produit.prix * quantite).toFixed(2)} €
          </span>
        </div>
      </div>
    </div>
  );
}
