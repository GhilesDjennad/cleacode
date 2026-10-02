import type { CleBrevetee } from "@/lib/types/catalogue";

export type JustificatifsCle = {
  numeroCle?: string;
  aCarte: boolean | null;
  fichierCartePath?: string;
  fichiersPaths?: Record<string, string>;
};

export type CartLine = {
  type: "cle";
  produit: CleBrevetee;
  quantite: number;
  prixUnitaire: number;
  justificatifs?: JustificatifsCle;
};

export function getLigneId(ligne: CartLine): string {
  return `cle-${ligne.produit.reference}`;
}

export function getLigneLibelle(ligne: CartLine): string {
  return `${ligne.produit.marquePrincipale} ${ligne.produit.modele}`;
}

export function getLigneImage(ligne: CartLine): string | undefined {
  return ligne.produit.image;
}

export function getLignePrixUnitaire(ligne: CartLine): number {
  return ligne.prixUnitaire ?? ligne.produit.prix;
}
