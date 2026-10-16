// Colonnes de cles_brevetees lisibles par tout le monde (tout sauf prix_pro)
const COLONNES_PUBLIQUES =
  "reference, marque_principale, marque_alternative, modele, prix, type, delai_livraison, prerequis, designation, image, supplement_sans_carte, attestations";

// prix_pro n'est demandé que pour un utilisateur connecté.
// Le type de retour "*" ne change rien à l'exécution : TypeScript ne sait pas
// analyser un texte construit dynamiquement. En le typant comme "*", les pages
// retrouvent exactement le typage qu'elles avaient avec select("*").
export function colonnesCatalogue(estConnecte: boolean): "*" {
  const colonnes = estConnecte
    ? `${COLONNES_PUBLIQUES}, prix_pro`
    : COLONNES_PUBLIQUES;
  return colonnes as "*";
}
