import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, KeyRound } from "lucide-react";
import {
  getLigneDetails,
  getLigneId,
  getLigneLibelle,
  getLigneImage,
  getLignePrixUnitaire,
  type CartLine,
} from "@/lib/catalogue/CartContext";
import { getLigneSupplement } from "@/lib/catalogue/cartLignes";
import { formaterPrix } from "@/lib/catalogue/formaterPrix";
import { getUrlPhotoCleBrevetee } from "@/lib/catalogue/images";

type CartItemProps = {
  ligne: CartLine;
  onQuantiteChange: (ligneId: string, quantite: number) => void;
  onSupprimer: (ligneId: string) => void;
};

export function CartItem({
  ligne,
  onQuantiteChange,
  onSupprimer,
}: CartItemProps) {
  const ligneId = getLigneId(ligne);
  const libelle = getLigneLibelle(ligne);
  const image = getLigneImage(ligne);
  const urlImage = getUrlPhotoCleBrevetee(image);
  const prixUnitaire = getLignePrixUnitaire(ligne);
  const supplement = getLigneSupplement(ligne);
  const { quantite } = ligne;

  const sousTitre = ligne.produit.marqueAlternative;

  return (
    <div className="relative flex gap-3 border-b py-3">
      {/* Bouton supprimer */}
      <button
        onClick={() => onSupprimer(ligneId)}
        className="absolute right-0 top-3 cursor-pointer rounded-full p-1 text-destructive hover:bg-destructive/10"
        aria-label="Retirer du panier"
      >
        <Trash2 className="size-4" />
      </button>

      {/* Image miniature */}
      <div className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-md border bg-white">
        {urlImage ? (
          <Image
            src={urlImage}
            alt={libelle}
            fill
            sizes="64px"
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
        <h4 className="text-sm font-semibold leading-tight">{libelle}</h4>
        {sousTitre && (
          <p className="text-xs text-muted-foreground">{sousTitre}</p>
        )}
        {getLigneDetails(ligne).map((detail) => (
          <p key={detail} className="text-xs break-words text-muted-foreground">
            {detail}
          </p>
        ))}

        <div className="mt-auto flex items-center justify-between pt-1">
          {/* Sélecteur de quantité */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Diminuer la quantité"
              className="cursor-pointer"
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
              aria-label="Augmenter la quantité"
              className="cursor-pointer"
              onClick={() => onQuantiteChange(ligneId, quantite + 1)}
            >
              <Plus className="size-3" />
            </Button>
          </div>

          <span className="text-sm font-semibold text-primary">
            {formaterPrix(prixUnitaire * quantite)}
          </span>
        </div>

        {/* Supplément "sans carte" : affiché pour que la somme des lignes = total */}
        {supplement > 0 && (
          <p className="text-right text-xs text-muted-foreground">
            + Supplément sans carte : {formaterPrix(supplement)}
          </p>
        )}
      </div>
    </div>
  );
}
