// Informations légales de l'éditeur du site, affichées dans les mentions
// légales. Les valeurs entre crochets sont à renseigner avec les informations
// officielles de l'entreprise (extrait Kbis ou d'immatriculation, avis de
// situation SIRENE) : tant qu'il en reste, le site ne doit pas être mis en ligne.
type InfosLegales = {
  nomCommercial: string;
  raisonSociale: string;
  formeJuridique: string;
  // Mettre null pour une entreprise individuelle (pas de capital social).
  capitalSocial: string | null;
  immatriculation: string;
  siret: string;
  numeroTva: string;
  directeurPublication: string;
};

export const INFOS_LEGALES: InfosLegales = {
  nomCommercial: "Cleacode",
  raisonSociale: "[À COMPLÉTER]",
  formeJuridique: "[À COMPLÉTER]",
  capitalSocial: "[À COMPLÉTER]",
  immatriculation: "[À COMPLÉTER]",
  siret: "[À COMPLÉTER]",
  numeroTva: "[À COMPLÉTER]",
  directeurPublication: "[À COMPLÉTER]",
};

// Hébergeur du site. L'adresse est celle indiquée dans les conditions légales
// de Vercel ; le numéro de téléphone (obligatoire dans les mentions légales)
// est à relever sur le site de Vercel.
export const HEBERGEUR = {
  nom: "Vercel Inc.",
  adresse: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
  telephone: "[À COMPLÉTER]",
};

// Durées de conservation des données personnelles, affichées dans la politique
// de confidentialité. À fixer avec l'entreprise : elles doivent être justifiées
// par la finalité (suivi du devis ou de la commande) et par les obligations
// légales (conservation des factures, par exemple).
export const DUREES_CONSERVATION = {
  demandesDevis: "[À COMPLÉTER]",
  commandes: "[À COMPLÉTER]",
  comptesPro: "[À COMPLÉTER]",
};
