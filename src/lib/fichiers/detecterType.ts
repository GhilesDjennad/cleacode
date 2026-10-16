// Détecte le VRAI type d'un fichier en lisant ses premiers octets (sa
// "signature"), et non son nom ni le type déclaré par le navigateur, que
// l'envoyeur peut falsifier à volonté.

export type TypeFichier = {
  extension: "jpg" | "png" | "pdf";
  mime: "image/jpeg" | "image/png" | "application/pdf";
};

const SIGNATURE_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export async function detecterTypeFichier(
  fichier: File,
): Promise<TypeFichier | null> {
  const octets = new Uint8Array(await fichier.slice(0, 8).arrayBuffer());

  // JPEG : FF D8 FF
  if (octets[0] === 0xff && octets[1] === 0xd8 && octets[2] === 0xff) {
    return { extension: "jpg", mime: "image/jpeg" };
  }

  // PNG : 89 50 4E 47 0D 0A 1A 0A
  if (SIGNATURE_PNG.every((octet, i) => octets[i] === octet)) {
    return { extension: "png", mime: "image/png" };
  }

  // PDF : "%PDF-" = 25 50 44 46 2D
  if (
    octets[0] === 0x25 &&
    octets[1] === 0x50 &&
    octets[2] === 0x44 &&
    octets[3] === 0x46 &&
    octets[4] === 0x2d
  ) {
    return { extension: "pdf", mime: "application/pdf" };
  }

  return null;
}
