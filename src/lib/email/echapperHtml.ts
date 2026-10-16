// Tout texte venant d'un utilisateur doit être "échappé" avant d'entrer
// dans du HTML : "<" devient "&lt;", il s'affiche donc au lieu d'être exécuté.
export function echapperHtml(texte: string): string {
  return texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
