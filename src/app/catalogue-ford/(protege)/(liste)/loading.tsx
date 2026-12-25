import { Skeleton } from "@/components/ui/skeleton";
import {
  celluleCle,
  celluleCommande,
  cellulePrix,
  celluleReferences,
  classesLigne,
  classesLigneNombre,
  classesPage,
  classesRecherche,
  classesTableau,
  EnTeteCatalogueFord,
  IntitulesColonnes,
} from "@/components/ford/GabaritFord";

// Le titre, les libellés et les intitulés ne dépendent pas des données : ils
// s'affichent tout de suite. Seuls le champ, le nombre et les lignes attendent.
export default function CatalogueFordLoading() {
  return (
    <main id="contenu" aria-busy="true" className={classesPage}>
      <p role="status" className="sr-only">
        Chargement du catalogue…
      </p>

      <EnTeteCatalogueFord />

      <div aria-hidden="true" className={classesRecherche}>
        <p className="text-sm font-medium">Rechercher une clé</p>
        <Skeleton className="mt-2 h-11 rounded-lg" />
        <p className="mt-2 text-sm text-muted-foreground">
          Une partie de la référence suffit, avec ou sans espaces ni tirets.
        </p>
      </div>

      <div aria-hidden="true">
        <div className={classesLigneNombre}>
          <Skeleton className="h-4 w-16" />
        </div>
        <div className={classesTableau}>
          <IntitulesColonnes />
          <ul className="divide-y">
            {Array.from({ length: 8 }, (_, rang) => (
              <li key={rang}>
                <LigneFantome />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

// Mêmes cellules que LigneCatalogueFord, aux mêmes hauteurs de ligne
function LigneFantome() {
  return (
    <div className={classesLigne}>
      <div className={celluleCle}>
        <div className="flex h-6 items-center">
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="mt-0.5 flex h-5 items-center">
          <Skeleton className="h-3.5 w-28" />
        </div>
      </div>
      <div className={celluleReferences}>
        <div className="mb-1.5 flex h-4 items-center lg:hidden">
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-18 rounded-md" />
          <Skeleton className="h-6 w-14 rounded-md" />
        </div>
      </div>
      <div className={cellulePrix}>
        <div className="flex h-6 items-center justify-end">
          <Skeleton className="h-4 w-12" />
        </div>
        <div className="flex h-4 items-center justify-end lg:hidden">
          <Skeleton className="h-3 w-8" />
        </div>
      </div>
      <div className={celluleCommande}>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-34 rounded-lg lg:h-10 lg:w-32" />
          <Skeleton className="h-11 flex-1 lg:h-10 lg:w-26 lg:flex-none" />
        </div>
      </div>
    </div>
  );
}
