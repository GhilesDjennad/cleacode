import { IdCard } from "lucide-react";

// Gabarit commun à la page et à son squelette de chargement (loading.tsx) :
// mêmes marges, même panneau, même grille. Rien ne bouge quand le catalogue
// arrive.

export const classesPage =
  "mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8";

export const classesPanneau =
  "mt-8 grid gap-4 rounded-xl border bg-card p-4 shadow-xs sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] sm:p-5";

export const classesGrille =
  "mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4";

// Hauteur de la ligne « 137 clés au catalogue » (et du bouton à côté)
export const classesLigneNombre =
  "mt-8 flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1";

// Texte fixe : affiché tel quel pendant le chargement aussi.
export function EnTeteCatalogue() {
  return (
    <header className="max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        Catalogue des clés brevetées
      </h1>
      <p className="mt-3 text-lg text-pretty text-muted-foreground">
        Trouvez votre clé par sa marque, son modèle ou sa référence, puis
        commandez le double en ligne.
      </p>
      <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
        <IdCard
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        Pour certaines clés, la carte de propriété vous sera demandée à la
        commande.
      </p>
    </header>
  );
}
