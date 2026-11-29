import { Skeleton } from "@/components/ui/skeleton";
import {
  classesGrille,
  classesLigneNombre,
  classesPage,
  classesPanneau,
  EnTeteCatalogue,
} from "@/components/catalogue/GabaritCatalogue";

// Le titre et les libellés ne dépendent pas des données : ils s'affichent
// tout de suite. Seuls les champs, le nombre de clés et les cartes attendent.
export default function CatalogueLoading() {
  return (
    <main id="contenu" aria-busy="true" className={classesPage}>
      <p role="status" className="sr-only">
        Chargement du catalogue…
      </p>

      <EnTeteCatalogue />

      <div aria-hidden="true" className={classesPanneau}>
        <div>
          <p className="text-sm font-medium">Rechercher une clé</p>
          <Skeleton className="mt-2 h-11 rounded-lg" />
        </div>
        <div>
          <p className="text-sm font-medium">Marque</p>
          <Skeleton className="mt-2 h-11 rounded-lg" />
        </div>
      </div>

      <div aria-hidden="true">
        {/* Même hauteur que la ligne « 137 clés au catalogue » */}
        <div className={classesLigneNombre}>
          <Skeleton className="h-4 w-36" />
        </div>
        <ul className={classesGrille}>
          {Array.from({ length: 8 }, (_, rang) => (
            <li key={rang}>
              <CarteFantome />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

// Mêmes proportions que KeyCard : photo carrée, nom, puis prix et référence.
function CarteFantome() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <Skeleton className="aspect-square rounded-none" />
      <div className="p-3 sm:p-4">
        <div className="flex h-[1.2rem] items-center">
          <Skeleton className="h-3.5 w-3/4" />
        </div>
        <div className="flex items-center justify-between gap-2 pt-3">
          <div className="flex h-7 items-center">
            <Skeleton className="h-5 w-14" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}
