import type { CleBrevetee } from "@/lib/types/catalogue";

// prixPro n'est présent que pour un client pro actif : le serveur ne l'envoie
// à personne d'autre.
export function getPrixEffectif(cle: CleBrevetee): number {
  return cle.prixPro ?? cle.prix;
}
