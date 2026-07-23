import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex w-full items-center justify-between">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="size-9 rounded-md" />
      </div>

      <div className="grid w-full gap-8 md:grid-cols-[240px_1fr]">
        {/* Filtres */}
        <div className="flex w-full flex-col gap-4">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>

        <div className="flex w-full flex-col gap-6">
          <Skeleton className="h-4 w-32" />
          <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="aspect-4/3 w-full rounded-md" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
