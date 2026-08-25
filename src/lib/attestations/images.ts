const BUCKET = "attestations";

export function getUrlPubliqueAttestation(cheminFichier: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${cheminFichier}`;
}
