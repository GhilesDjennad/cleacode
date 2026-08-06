export type LigneCommandeFord = {
  cleFordId: string;
  referenceCleacode: string;
  referencesFord: string[];
  prix: number;
  quantite: number;
};

export type CommandeFord = {
  id: string;
  clientId: string;
  numeroClient: string;
  nomSociete?: string;
  lignes: LigneCommandeFord[];
  total: number;
  statut: "en_attente" | "facturee";
  factureId?: string;
  createdAt: string;
};

export type FactureFord = {
  id: string;
  clientId: string;
  numeroClient: string;
  nomSociete?: string;
  periode: string;
  montantTotal: number;
  createdAt: string;
};
