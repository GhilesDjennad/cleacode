import type { CleBrevetee } from "@/lib/types/catalogue";

export type JustificatifsCle = {
  numeroCle?: string;
  aCarte: boolean | null;
  fichierCartePath?: string;
  fichiersPaths?: Record<string, string>;
};

// Ce que le serveur renvoie, pour chaque ligne, quand un prix a changé
export type PrixLigne = { prixUnitaire: number; supplement: number };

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

// Une ligne, c'est une clé ET ses informations : la même référence avec un
// autre numéro ou d'autres documents est une autre clé à fabriquer.
export function getLigneId(ligne: CartLine): string {
  const { numeroCle, aCarte, fichierCartePath, fichiersPaths } =
    ligne.justificatifs ?? {};
  return JSON.stringify([
    ligne.produit.reference,
    numeroCle ?? "",
    aCarte ?? null,
    fichierCartePath ?? "",
    ...Object.values(fichiersPaths ?? {}),
  ]);
}

// La référence, et ce qui distingue deux lignes de la même clé : à afficher
// sous son nom
export function getLigneDetails(ligne: CartLine): string[] {
  const { numeroCle, aCarte } = ligne.justificatifs ?? {};
  return [
    `Réf. ${ligne.produit.reference}`,
    ...(numeroCle ? [`N° de clé : ${numeroCle}`] : []),
    ...(aCarte === true ? ["Carte de propriété jointe"] : []),
    ...(aCarte === false ? ["Justificatifs joints"] : []),
  ];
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
