export type DocumentDossier = {
  id: string;
  label: string;
  proUniquement?: boolean;
};

export const DOSSIER_ALTERNATIF: DocumentDossier[] = [
  {
    id: "piece-identite",
    label: "Pièce d'identité (recto et verso)",
  },
  {
    id: "attestation-domicile",
    label: "Attestation de domicile de moins de 3 mois",
  },
  {
    id: "attestation-honneur",
    label: "Attestation sur l'honneur complétée et signée",
  },
  {
    id: "bon-commande",
    label: "Bon de commande (professionnels)",
    proUniquement: true,
  },
];
