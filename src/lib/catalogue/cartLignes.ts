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
  // Supplément "sans carte" de cette ligne (absent ou 0 = aucun).
  // Affichage uniquement : le serveur le recalcule lui-même au paiement.
  supplement?: number;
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

// Supplément facturé UNE fois par ligne (pas par exemplaire).
// Si la règle devient "par clé" : multiplier par ligne.quantite ici.
export function getLigneSupplement(ligne: CartLine): number {
  return ligne.supplement ?? 0;
}

export function getLigneTotal(ligne: CartLine): number {
  return (
    getLignePrixUnitaire(ligne) * ligne.quantite + getLigneSupplement(ligne)
  );
}
