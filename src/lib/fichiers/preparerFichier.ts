import { detecterTypeFichier } from "./detecterType";
import { TAILLE_MAX_MO, TAILLE_MAX_OCTETS } from "./limites";

export type ResultatPreparation =
  | { ok: true; fichier: File }
  | { ok: false; message: string };

// Ce que le champ accepte, et ce qu'on répond à un fichier qui n'en est pas un
const REFUS = {
  photo: "n'est pas une photo JPEG ou PNG lisible. Choisissez une autre photo.",
  pdf: "n'est pas un vrai PDF. Choisissez un autre fichier.",
  "photo-ou-pdf":
    "n'est ni une photo JPEG ou PNG lisible, ni un PDF. Choisissez un autre fichier.",
};

export type FormatsAcceptes = keyof typeof REFUS;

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

// Le navigateur essaie vraiment de lire l'image : c'est le seul moyen de savoir
// si elle est bonne. Null pour un texte renommé en .jpg ou une photo abîmée.
async function ouvrirImage(fichier: File): Promise<ImageBitmap | null> {
  try {
    // L'orientation EXIF (photo prise en portrait) est appliquée au décodage.
    return await createImageBitmap(fichier);
  } catch {
    return null;
  }
}

export async function estPhotoLisible(fichier: File): Promise<boolean> {
  const image = await ouvrirImage(fichier);
  image?.close();
  return image !== null;
}

// Redessine l'image en plus petit et la ré-encode en JPEG.
// Renvoie null si aucun essai ne passe sous la limite.
async function reduireImage(
  image: ImageBitmap,
  nom: string,
): Promise<File | null> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  for (const { coteMax, qualite } of ESSAIS) {
    const echelle = Math.min(1, coteMax / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * echelle));
    canvas.height = Math.max(1, Math.round(image.height * echelle));

    // Fond blanc : le JPEG n'a pas de transparence (sinon elle devient noire).
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await versJpeg(canvas, qualite);
    if (blob && blob.size <= TAILLE_MAX_OCTETS) {
      return new File([blob], nomEnJpg(nom), {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    }
  }
  return null;
}

// Prépare un fichier choisi par l'utilisateur avant l'envoi au serveur. On se
// fie au contenu : le nom et le type annoncé peuvent mentir.
// - photo : réduite automatiquement si elle est lourde ;
// - PDF : on ne peut pas le réduire ici, on vérifie seulement la taille.
export async function preparerFichier(
  brut: File,
  formats: FormatsAcceptes,
): Promise<ResultatPreparation> {
  const refus: ResultatPreparation = {
    ok: false,
    message: `« ${brut.name} » ${REFUS[formats]}`,
  };
  const type = await detecterTypeFichier(brut).catch(() => null);

  // L'aperçu se fie au type annoncé : on le corrige s'il ne suit pas le contenu
  const fichier =
    !type || brut.type === type.mime
      ? brut
      : new File([brut], brut.name, { type: type.mime });

  if (type?.extension === "pdf") {
    if (formats === "photo") return refus;
    if (fichier.size > TAILLE_MAX_OCTETS) {
      const conseil =
        formats === "pdf"
          ? "Réduisez sa taille, puis choisissez-le à nouveau."
          : "Réduisez sa taille ou envoyez plutôt une photo du document.";
      return {
        ok: false,
        message: `« ${fichier.name} » dépasse ${TAILLE_MAX_MO} Mo. ${conseil}`,
      };
    }
    return { ok: true, fichier };
  }

  if (formats === "pdf") return refus;

  if (fichier.size > ENTREE_MAX_OCTETS) {
    return {
      ok: false,
      message: `« ${fichier.name} » est trop volumineux. Choisissez une image de moins de ${ENTREE_MAX_MO} Mo.`,
    };
  }

  const image = await ouvrirImage(fichier);
  if (!image) return refus;

  try {
    // Le serveur ne prend que le JPEG et le PNG : une autre photo que ce
    // navigateur sait lire (HEIC d'un iPhone, WebP) est convertie en JPEG.
    const formatAccepte = type !== null;
    if (formatAccepte && fichier.size <= SEUIL_COMPRESSION_OCTETS) {
      return { ok: true, fichier };
    }

    const reduit = await reduireImage(image, fichier.name);
    const originalAcceptable =
      formatAccepte && fichier.size <= TAILLE_MAX_OCTETS;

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
  } finally {
    image.close();
  }
}
