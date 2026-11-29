// Le catalogue FORD retient son adresse, recherche comprise, pour que
// « Retour au catalogue » ramène, depuis la fiche d'une clé, à la même liste.

export const ADRESSE_CATALOGUE_FORD = "/catalogue-ford";

const CLE_STOCKAGE = "cleacode:retour-catalogue-ford";

export function memoriserRetourCatalogueFord(adresse: string) {
  try {
    sessionStorage.setItem(CLE_STOCKAGE, adresse);
  } catch {
    // Stockage indisponible (navigation privée stricte) : on reviendra au début
  }
}

export function lireRetourCatalogueFord(): string {
  try {
    const adresse = sessionStorage.getItem(CLE_STOCKAGE);
    // Seulement la page du catalogue, avec ou sans recherche
    if (
      adresse === ADRESSE_CATALOGUE_FORD ||
      adresse?.startsWith(`${ADRESSE_CATALOGUE_FORD}?`)
    ) {
      return adresse;
    }
  } catch {
    // Stockage indisponible : début du catalogue
  }
  return ADRESSE_CATALOGUE_FORD;
}
