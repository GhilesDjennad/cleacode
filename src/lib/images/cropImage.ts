export type PixelCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const TAILLE_SORTIE = 800;

function chargerImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (err) => reject(err));
    image.crossOrigin = "anonymous";
    image.src = url;
  });
}

function rayons(degres: number): number {
  return (degres * Math.PI) / 180;
}

export async function recadrerImage(
  imageSrc: string,
  pixelCrop: PixelCrop,
  rotationDegres = 0,
): Promise<Blob> {
  const image = await chargerImage(imageSrc);

  // 1ère étape : dessiner l'image complète tournée sur un grand canvas intermédiaire
  const rad = rayons(rotationDegres);
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const largeurTournee = image.width * cos + image.height * sin;
  const hauteurTournee = image.width * sin + image.height * cos;

  const canvasIntermediaire = document.createElement("canvas");
  canvasIntermediaire.width = largeurTournee;
  canvasIntermediaire.height = hauteurTournee;
  const ctxIntermediaire = canvasIntermediaire.getContext("2d");

  if (!ctxIntermediaire) {
    throw new Error("Impossible de créer le contexte du canvas.");
  }

  // Fond blanc pour éviter que les coins vides créés par la rotation
  // deviennent noirs une fois convertis en JPEG (qui ne gère pas la transparence)
  ctxIntermediaire.fillStyle = "#ffffff";
  ctxIntermediaire.fillRect(0, 0, largeurTournee, hauteurTournee);

  ctxIntermediaire.translate(largeurTournee / 2, hauteurTournee / 2);
  ctxIntermediaire.rotate(rad);
  ctxIntermediaire.drawImage(image, -image.width / 2, -image.height / 2);

  // 2ème étape : recadrer la zone sélectionnée depuis l'image tournée, vers la taille de sortie finale
  const canvas = document.createElement("canvas");
  canvas.width = TAILLE_SORTIE;
  canvas.height = TAILLE_SORTIE;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Impossible de créer le contexte du canvas.");
  }

  ctx.drawImage(
    canvasIntermediaire,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    TAILLE_SORTIE,
    TAILLE_SORTIE,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Erreur lors de la génération de l'image."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      0.85,
    );
  });
}
