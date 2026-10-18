// Vercel refuse toute requête de plus de 4,5 Mo (tous les plans) avant même qu'elle
// atteigne notre code. Chaque fichier part dans sa propre requête : on plafonne donc
// chaque fichier à 4 Mo, ce qui laisse de la marge pour le reste de la requête.
// Cette valeur est la seule à modifier : serveur, formulaires et textes l'utilisent.
export const TAILLE_MAX_MO = 4;
export const TAILLE_MAX_OCTETS = TAILLE_MAX_MO * 1024 * 1024;
