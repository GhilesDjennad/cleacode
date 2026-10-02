export type PrerequisType =
  | "FOURNIR LE N° DE CLE"
  | "FOURNIR CARTE OU JUSTIFICATIFS"
  | "N° DE CARTE OU JUSTIFICATIFS"
  | "SI PERTE CARTE = RENOUVELLEMENT PAYANT"
  | "CLE MODELE A FOURNIR OBLIGATOIREMENT";

export type CleBrevetee = {
  reference: string;
  marquePrincipale: string;
  marqueAlternative?: string;
  modele: string;
  prix: number;
  type: "INDIVIDUELLE" | "PASSE";
  delaiLivraison: string;
  prerequis: PrerequisType[];
  designation?: string;
  image?: string;
  supplementSansCarte?: number;
  attestations: string[];
  prixPro?: number;
};

export type JustificatifsLigne = {
  aCarte: boolean | null;
  fichierCarte?: File;
  champsTexte: Record<string, string>;
  fichiers: Record<string, File>;
  complet: boolean;
};
