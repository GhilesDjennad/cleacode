import type { CleBrevetee } from "@/lib/types/catalogue";

export function getPrixEffectif(cle: CleBrevetee, estPro: boolean): number {
  if (estPro && cle.prixPro !== undefined) {
    return cle.prixPro;
  }
  return cle.prix;
}
