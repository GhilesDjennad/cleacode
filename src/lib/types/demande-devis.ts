export type DemandeDevis = {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photoFacePath: string;
  photoCotePath: string;
  statut:
    | "nouvelle"
    | "devis_envoye"
    | "payee"
    | "refusee"
    | "prete"
    | "remboursee";
  montantDevis?: number;
  montantRembourse?: number;
  createdAt: string;
};
