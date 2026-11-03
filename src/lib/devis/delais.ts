// Un devis resté sans réponse est refusé automatiquement au bout de ce délai
// (voir src/app/api/cron/refus-devis-automatique/route.ts). La page du devis
// annonce la même durée au client : une seule valeur pour les deux.
export const DELAI_REFUS_AUTOMATIQUE_JOURS = 15;
