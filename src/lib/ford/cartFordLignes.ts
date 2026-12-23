import type { CleFord } from "@/lib/types/cle-ford";

export type CartFordLine = {
  produit: CleFord;
  quantite: number;
  // Appris à l'envoi : la clé n'est plus au catalogue
  indisponible?: boolean;
};

export function getLigneFordId(ligne: CartFordLine): string {
  return ligne.produit.id;
}
