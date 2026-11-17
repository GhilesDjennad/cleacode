import { Skeleton } from "@/components/ui/skeleton";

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

      {/* Barre de filtres */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-9 w-full sm:w-40" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-9 w-full sm:w-45" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-full sm:w-45" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-9 w-full sm:w-40" />
        </div>
        <div className="flex gap-2 sm:ml-auto">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-40" />
        </div>
      </div>

      {/* Résultats */}
      <div className="mt-8 flex w-full flex-col gap-4">
        {/* Compteur, aligné à gauche comme dans le catalogue */}
        <Skeleton className="h-5 w-24" />

        <div className="grid w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="aspect-square w-full rounded-md" />
              <div className="flex flex-col gap-1 p-1">
                <Skeleton className="h-4 w-3/4" />
                <div className="mt-1 flex items-center justify-between">
                  <Skeleton className="h-5 w-12" />
                  <Skeleton className="h-3 w-14" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
