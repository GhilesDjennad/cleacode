// Gabarit commun à la fiche et à son squelette de chargement (loading.tsx) :
// rien ne bouge quand la clé arrive.

export const classesPageFiche =
  "mx-auto w-full max-w-6xl px-4 pt-6 pb-12 sm:px-6 md:pt-8 md:pb-16 lg:px-8";

export const classesGrilleFiche =
  "mt-6 grid gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14";

// La photo reste visible pendant qu'on remplit la commande, à droite
export const classesColonnePhoto =
  "md:sticky md:top-[calc(var(--hauteur-collant,7rem)+1.5rem)] md:self-start";

// Sur mobile, une bande blanche d'un bord à l'autre ; dès sm, une carte
export const classesCarteCommande =
  "-mx-4 border-y bg-card px-4 py-6 shadow-sm sm:mx-0 sm:rounded-2xl sm:border sm:p-6";
