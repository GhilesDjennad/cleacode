import type { LigneCommande } from "@/lib/types/commande";

export const BUCKET_JUSTIFICATIFS = "justificatifs-temporaires";

/** Les fichiers joints à des lignes de commande. */
export function cheminsJustificatifs(
  lignes: Pick<LigneCommande, "justificatifs">[],
): string[] {
  return lignes.flatMap(({ justificatifs }) => {
    if (!justificatifs) return [];
    const { fichierCartePath, fichiersPaths } = justificatifs;
    return [
      ...(fichierCartePath ? [fichierCartePath] : []),
      ...Object.values(fichiersPaths ?? {}),
    ];
  });
}
