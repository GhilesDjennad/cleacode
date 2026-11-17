import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type ChampSkeletonProps = {
  largeurLibelle: string;
  largeurChamp: string;
};

// Libellé (text-xs, ligne de 16 px) puis champ (h-9) : mêmes hauteurs que FiltresCatalogue
function ChampSkeleton({ largeurLibelle, largeurChamp }: ChampSkeletonProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-4 items-center">
        <Skeleton className={cn("h-3", largeurLibelle)} />
      </div>
      <Skeleton className={cn("h-9 w-full", largeurChamp)} />
    </div>
  );
}

export default function CatalogueLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <p role="status" className="sr-only">
        Chargement du catalogue…
      </p>

      {/* En-tête : mêmes hauteurs que le titre (36 puis 40 px) et le texte (28 px par ligne) */}
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <Skeleton className="h-9 w-72 sm:h-10 sm:w-96" />
        <div>
          <div className="py-1">
            <Skeleton className="h-5 w-full" />
          </div>
          <div className="py-1 sm:hidden">
            <Skeleton className="h-5 w-2/3" />
          </div>
        </div>
      </div>

      {/* Barre de filtres : 4 champs, puis 2 boutons (empilés sur mobile) */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <ChampSkeleton largeurLibelle="w-16" largeurChamp="sm:w-40" />
        <ChampSkeleton largeurLibelle="w-16" largeurChamp="sm:w-45" />
        <ChampSkeleton largeurLibelle="w-24" largeurChamp="sm:w-45" />
        <ChampSkeleton largeurLibelle="w-16" largeurChamp="sm:w-40" />
        <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
          <Skeleton className="h-9 w-full sm:w-28" />
          <Skeleton className="h-9 w-full sm:w-40" />
        </div>
      </div>

      {/* Résultats */}
      <div className="mt-8 flex w-full flex-col gap-4">
        {/* Compteur, aligné à gauche comme dans le catalogue */}
        <Skeleton className="h-5 w-24" />

        <div className="grid w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            // Même enveloppe que KeyCard : carte blanche, photo carrée, texte en p-3
            <div key={i} className="overflow-hidden rounded-xl border bg-card">
              <Skeleton className="aspect-square w-full rounded-none" />
              <div className="flex flex-col gap-1 p-3">
                <div className="flex h-4.5 items-center">
                  <Skeleton className="h-3.5 w-3/4" />
                </div>
                {/* Sur mobile, les cartes sont étroites : le titre passe souvent sur deux lignes */}
                <div className="flex h-4.5 items-center sm:hidden">
                  <Skeleton className="h-3.5 w-1/2" />
                </div>
                <div className="flex items-end justify-between pt-2">
                  <div className="flex h-7 items-center">
                    <Skeleton className="h-5 w-12" />
                  </div>
                  <div className="flex h-4 items-center">
                    <Skeleton className="h-3 w-14" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
