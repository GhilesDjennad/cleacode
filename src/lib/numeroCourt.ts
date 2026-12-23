// « 3F2A9C1B » : le début de l'identifiant d'une commande ou d'une demande.
// Assez court pour être dicté au téléphone, et la recherche de l'admin le
// retrouve.
export function numeroCourt(id: string) {
  return id.slice(0, 8).toUpperCase();
}
