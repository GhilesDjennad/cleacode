import type { CleBrevetee } from "@/lib/types/catalogue";
import type { Telecommande } from "@/lib/types/telecommande";
import type { Badge } from "@/lib/types/badge";

export type JustificatifsCle = {
  numeroCle?: string;
  aCarte: boolean | null;
  fichierCartePath?: string;
  fichiersPaths?: Record<string, string>;
};

export type CartLine =
  | {
      type: "cle";
      produit: CleBrevetee;
      quantite: number;
      justificatifs?: JustificatifsCle;
    }
  | { type: "telecommande"; produit: Telecommande; quantite: number }
  | { type: "badge"; produit: Badge; quantite: number };

export function getLigneId(ligne: CartLine): string {
  switch (ligne.type) {
    case "cle":
      return `cle-${ligne.produit.reference}`;
    case "telecommande":
      return `telecommande-${ligne.produit.id}`;
    case "badge":
      return `badge-${ligne.produit.id}`;
  }
}

export function getLigneLibelle(ligne: CartLine): string {
  switch (ligne.type) {
    case "cle":
      return `${ligne.produit.marquePrincipale} ${ligne.produit.modele}`;
    case "telecommande":
      return `${ligne.produit.marque} ${ligne.produit.original}`;
    case "badge":
      return ligne.produit.marque;
  }
}

export function getLigneImage(ligne: CartLine): string | undefined {
  return ligne.produit.image;
}
