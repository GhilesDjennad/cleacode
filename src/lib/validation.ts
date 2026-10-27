// Contrôles et arrondis partagés par les Server Actions et les formulaires.
// Ce fichier n'a volontairement PAS "use server" : un fichier "use server" ne peut
// exporter que des fonctions async, alors que celles-ci sont des fonctions ordinaires.

// Plafond d'un devis, en euros. Il rattrape surtout une faute de frappe (15000 au lieu de 150).
export const MONTANT_DEVIS_MAX = 2000;

// Année entre 2000 et 2099, puis mois de 01 à 12. Exemple valide : "2026-03".
const MOIS_REGEX = /^20\d{2}-(0[1-9]|1[0-2])$/;

// Arrondit un montant en euros au centime : 9.049999999999999 devient 9.05.
// Les nombres à virgule sont approximatifs en JavaScript : 10.1 - 1.05 ne vaut pas exactement 9.05.
export function arrondirAuCentime(montant: number): number {
  return Math.round(montant * 100) / 100;
}
// Les paramètres sont typés « unknown » : le type annoncé par TypeScript (number, string)
// ne garantit rien à l'exécution, car la valeur vient du navigateur.

export function estMontantValide(valeur: unknown): boolean {
  return (
    typeof valeur === "number" &&
    Number.isFinite(valeur) &&
    valeur > 0 &&
    valeur <= MONTANT_DEVIS_MAX &&
    // Au plus 2 décimales : 12.345 est refusé, 12.34 est accepté
    arrondirAuCentime(valeur) === valeur
  );
}

export function estMoisValide(valeur: unknown): boolean {
  return typeof valeur === "string" && MOIS_REGEX.test(valeur);
}
