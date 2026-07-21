// src/lib/catalogue/prerequis.ts
import type { PrerequisType } from "@/lib/types/catalogue";

export type PrerequisAffichage = "texte-libre" | "upload" | "information";

export const PREREQUIS_CONFIG: Record<
  PrerequisType,
  { affichage: PrerequisAffichage; label: string }
> = {
  "FOURNIR LE N° DE CLE": {
    affichage: "texte-libre",
    label: "Numéro de la clé",
  },
  "FOURNIR CARTE OU JUSTIFICATIFS": {
    affichage: "upload",
    label: "Carte ou justificatifs",
  },
  "N° DE CARTE OU JUSTIFICATIFS": {
    affichage: "upload",
    label: "N° de carte ou justificatifs",
  },
  "SI PERTE CARTE = RENOUVELLEMENT PAYANT": {
    affichage: "information",
    label: "En cas de perte de carte, le renouvellement est payant.",
  },
  "CLE MODELE A FOURNIR OBLIGATOIREMENT": {
    affichage: "information",
    label: "La clé modèle doit obligatoirement être envoyée par courrier.",
  },
};
