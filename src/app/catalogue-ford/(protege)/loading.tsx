import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueFordLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      {/* En-tête */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <Skeleton className="size-12 rounded-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>

      {/* Barre de filtres */}
      <div className="flex items-end gap-3 rounded-lg border bg-muted/30 p-4">
        <Skeleton className="h-9 w-56" />
        <div className="ml-auto flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      {/* Résultats */}
      <div className="mt-8 flex w-full flex-col gap-4">
        <div className="flex items-center justify-end">
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>

        <div className="grid w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="aspect-square w-full rounded-md" />
              <div className="flex flex-col gap-2 p-1">
                <Skeleton className="h-4 w-3/4" />
                <div className="flex flex-wrap gap-1">
                  <Skeleton className="h-4 w-10 rounded-full" />
                  <Skeleton className="h-4 w-10 rounded-full" />
                  <Skeleton className="h-4 w-8 rounded-full" />
                </div>
                <Skeleton className="mt-1 h-5 w-14" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
