// Accepte uniquement un chemin interne du site (« /cles-brevetees »), sinon renvoie « / ».
// On laisse le parseur d'URL (le même que celui du navigateur) trancher plutôt que de tester
// à la main : il gère les cas vicieux comme « //site.com », « /\site.com » ou « /<tabulation>/site.com ».
const BASE_FICTIVE = "http://base-fictive.invalid";

export function destinationSure(valeur: string | null | undefined): string {
  if (!valeur) return "/";

  try {
    const url = new URL(valeur, BASE_FICTIVE);
    // Si l'adresse pointe ailleurs que sur notre base fictive, c'était un site externe.
    if (url.origin !== BASE_FICTIVE) return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
