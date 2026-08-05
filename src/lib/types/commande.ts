export type JustificatifsLigneCommande = {
  numeroCle?: string;
  aCarte: boolean | null;
  fichierCartePath?: string;
  fichiersPaths?: Record<string, string>;
};

export type LigneCommande = {
  type: "cle" | "telecommande" | "badge";
  id: string;
  libelle: string;
  prix: number;
  quantite: number;
  justificatifs?: JustificatifsLigneCommande;
};

export type Commande = {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  rue: string;
  codePostal: string;
  ville: string;
  lignes: LigneCommande[];
  total: number;
  statut: "en_attente" | "payee" | "prete" | "remboursee";
  createdAt: string;
};

export type LigneRemboursee = {
  ligneId: string;
  quantite: number;
};

export type Remboursement = {
  id: string;
  montant: number;
  lignesRemboursees: LigneRemboursee[];
  createdAt: string;
};
