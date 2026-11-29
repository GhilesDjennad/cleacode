// Règles de l'annonce du site, communes au formulaire (navigateur) et à
// l'enregistrement (serveur).

// Au-delà, le bandeau prend trop de place sur mobile
export const LIMITE_ANNONCE = 150;

// Le bandeau tient sur une ligne : retours à la ligne et espaces répétés
// deviennent de simples espaces.
export function normaliserMessage(message: string) {
  return message.replace(/\s+/g, " ").trim();
}

// En caractères visibles (un émoji compte pour un)
export function longueurMessage(message: string) {
  return Array.from(message).length;
}

export function caracteresEnTrop(message: string) {
  return Math.max(0, longueurMessage(message) - LIMITE_ANNONCE);
}

// Ce qui empêche de publier ce message, ou null. Une annonce masquée n'est
// pas affichée : son message n'a pas à respecter la limite (il sera vérifié
// à la prochaine publication).
export function problemeAnnonce(
  message: string,
  actif: boolean,
): string | null {
  if (!actif) return null;
  if (message === "") return "Écrivez le message à afficher.";
  const enTrop = caracteresEnTrop(message);
  if (enTrop > 0) {
    return `Raccourcissez le message : ${enTrop} caractère${enTrop > 1 ? "s" : ""} en trop.`;
  }
  return null;
}
