export type LigneCommande = {
  type: "cle" | "telecommande" | "badge";
  id: string;
  libelle: string;
  prix: number;
  quantite: number;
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
  statut: "en_attente" | "payee" | "annulee";
  facturePath?: string;
  createdAt: string;
};
