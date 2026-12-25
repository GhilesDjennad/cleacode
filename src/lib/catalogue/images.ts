export const BUCKET_CLES_BREVETEES = "cles-brevetees-photos";

export function getUrlPhotoCleBrevetee(
  image: string | null | undefined,
): string | null {
  if (!image) return null;

  // Déjà une URL complète ou un chemin local — retournée telle quelle
  if (image.startsWith("/") || image.startsWith("http")) {
    return image;
  }

  // Sinon, c'est un simple nom de fichier stocké dans le bucket public
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET_CLES_BREVETEES}/${image}`;
}
