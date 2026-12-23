// « 3F2A9C1B » : le début de l'identifiant d'une commande ou d'une demande.
// Assez court pour être dicté au téléphone, et la recherche de l'admin le
// retrouve.
export function numeroCourt(id: string) {
  return id.slice(0, 8).toUpperCase();
}

// Le filtre PostgREST qui retrouve ce numéro : tous les identifiants entre le
// premier et le dernier qui commencent ainsi. Vide si le mot n'en est pas un.
export function filtreNumeroCourt(mot: string) {
  if (!/^[0-9a-f]{8}$/i.test(mot)) return [];
  const debut = `${mot}-0000-0000-0000-000000000000`;
  const fin = `${mot}-ffff-ffff-ffff-ffffffffffff`;
  return [`and(id.gte.${debut},id.lte.${fin})`];
}
