import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "./limites";

export type ResultatPreparation =
  | { ok: true; fichier: File }
  | { ok: false; message: string };

// En dessous de ce poids, une image part telle quelle (inutile de la retoucher).
const SEUIL_COMPRESSION_OCTETS = 1.5 * 1024 * 1024;

// Garde-fou : on ne tente pas de décoder une image démesurée (mémoire du navigateur).
const ENTREE_MAX_MO = 30;
const ENTREE_MAX_OCTETS = ENTREE_MAX_MO * 1024 * 1024;

// Du plus fidèle au plus léger : on s'arrête au premier essai qui passe sous la limite.
const ESSAIS = [
  { coteMax: 2400, qualite: 0.85 },
  { coteMax: 2000, qualite: 0.8 },
  { coteMax: 1600, qualite: 0.7 },
  { coteMax: 1200, qualite: 0.6 },
];

function versJpeg(
  canvas: HTMLCanvasElement,
  qualite: number,
): Promise<Blob | null> {
  return new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", qualite),
  );
}

function nomEnJpg(nom: string): string {
  const sansExtension = nom.replace(/\.[^.]+$/, "");
  return `${sansExtension || "photo"}.jpg`;
}

// Redessine l'image en plus petit et la ré-encode en JPEG.
// Renvoie null si l'image est illisible ou si aucun essai ne passe sous la limite.
async function reduireImage(fichier: File): Promise<File | null> {
  let image: ImageBitmap;
  try {
    // Le navigateur applique l'orientation EXIF (photo prise en portrait) au décodage.
    image = await createImageBitmap(fichier);
  } catch {
    return null; // fichier illisible ou format non géré par ce navigateur
  }

  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    for (const { coteMax, qualite } of ESSAIS) {
      const echelle = Math.min(
        1,
        coteMax / Math.max(image.width, image.height),
      );
      canvas.width = Math.max(1, Math.round(image.width * echelle));
      canvas.height = Math.max(1, Math.round(image.height * echelle));

      // Fond blanc : le JPEG n'a pas de transparence (sinon elle devient noire).
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      const blob = await versJpeg(canvas, qualite);
      if (blob && blob.size <= TAILLE_MAX_OCTETS) {
        return new File([blob], nomEnJpg(fichier.name), {
          type: "image/jpeg",
          lastModified: Date.now(),
        });
      }
    }
    return null;
  } finally {
    image.close();
  }
}

// Prépare un fichier choisi par l'utilisateur avant l'envoi au serveur :
// - image : réduite automatiquement si elle est lourde ;
// - autre (PDF...) : on ne peut pas le réduire ici, on vérifie seulement la taille.
export async function preparerFichier(
  fichier: File,
): Promise<ResultatPreparation> {
  if (!fichier.type.startsWith("image/")) {
    if (fichier.size > TAILLE_MAX_OCTETS) {
      return {
        ok: false,
        message: `« ${fichier.name} » dépasse ${TAILLE_MAX_MO} Mo. Réduisez sa taille ou envoyez plutôt une photo du document.`,
      };
    }
    return { ok: true, fichier };
  }

  if (fichier.size <= SEUIL_COMPRESSION_OCTETS) {
    return { ok: true, fichier };
  }

  if (fichier.size > ENTREE_MAX_OCTETS) {
    return {
      ok: false,
      message: `« ${fichier.name} » est trop volumineux. Choisissez une image de moins de ${ENTREE_MAX_MO} Mo.`,
    };
  }

  const reduit = await reduireImage(fichier);
  const originalAcceptable = fichier.size <= TAILLE_MAX_OCTETS;

  // On garde la version réduite, sauf si l'original passe déjà et qu'elle n'est pas plus légère.
  if (reduit && (!originalAcceptable || reduit.size < fichier.size)) {
    return { ok: true, fichier: reduit };
  }
  if (originalAcceptable) {
    return { ok: true, fichier };
  }
  return {
    ok: false,
    message: `« ${fichier.name} » dépasse ${TAILLE_MAX_MO} Mo et n'a pas pu être réduit. Choisissez une autre image.`,
  };
}
