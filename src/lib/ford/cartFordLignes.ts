import type { CleFord } from "@/lib/types/cle-ford";

export type CartFordLine = {
  produit: CleFord;
  quantite: number;
};

export function getLigneFordId(ligne: CartFordLine): string {
  return ligne.produit.id;
}
