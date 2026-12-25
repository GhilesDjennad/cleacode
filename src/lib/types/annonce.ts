export type AnnonceSite = {
  actif: boolean;
  message: string | null;
  // Fermeture de la boutique : premier et dernier jours fermés (« 2026-08-10 »),
  // les deux ou aucun
  fermeDu: string | null;
  fermeAu: string | null;
};
