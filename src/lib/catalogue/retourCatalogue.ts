// Le catalogue retient son adresse (recherche, marque, clés affichées) pour
// que « Retour au catalogue » et l'après-ajout au panier y ramènent tel quel.

export const ADRESSE_CATALOGUE = "/cles-brevetees/catalogue";

const CLE_STOCKAGE = "cleacode:retour-catalogue";

export function memoriserRetourCatalogue(adresse: string) {
  try {
    sessionStorage.setItem(CLE_STOCKAGE, adresse);
  } catch {
    // Stockage indisponible (navigation privée stricte) : on reviendra au début
  }
}

export function lireRetourCatalogue(): string {
  try {
    const adresse = sessionStorage.getItem(CLE_STOCKAGE);
    return adresse?.startsWith(ADRESSE_CATALOGUE) ? adresse : ADRESSE_CATALOGUE;
  } catch {
    return ADRESSE_CATALOGUE;
  }
}
