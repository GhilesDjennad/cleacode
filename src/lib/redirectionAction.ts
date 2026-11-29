// Next.js 16 : quand une action serveur redirige (par exemple vers Stripe),
// la promesse de l'action est rejetée avec une erreur « NEXT_REDIRECT » alors
// que Next.js a déjà lancé la navigation. Ce n'est donc pas un échec : il
// suffit de laisser la page partir.
export function estRedirection(erreur: unknown) {
  return (
    typeof erreur === "object" &&
    erreur !== null &&
    "digest" in erreur &&
    typeof erreur.digest === "string" &&
    erreur.digest.startsWith("NEXT_REDIRECT;")
  );
}
