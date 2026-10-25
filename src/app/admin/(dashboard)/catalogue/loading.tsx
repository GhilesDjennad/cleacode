import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueLoading() {
  return (
    <div className="p-6">
      <Skeleton className="mb-6 h-8 w-64" />

      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-4 w-32" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      {/* Barre de filtres regroupée */}
      <div className="mb-6 flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <Skeleton className="h-9 w-full sm:max-w-xs" />
        <Skeleton className="h-9 w-full sm:w-45" />
        <Skeleton className="h-9 w-full sm:w-40" />
        <Skeleton className="h-9 w-full sm:ml-auto sm:w-40" />
      </div>

      {/* Vue mobile — cartes */}
      <div className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-2 rounded-lg border bg-card p-4"
          >
            {" "}
            <div className="flex items-start justify-between">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
            <div className="flex justify-end">
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Vue desktop — tableau */}
      <div className="hidden overflow-hidden rounded-md border bg-card md:block">
        <div className="flex items-center gap-4 border-b bg-primary p-4">
          <Skeleton className="h-4 w-10 bg-primary-foreground/20" />
          <Skeleton className="h-4 flex-1 bg-primary-foreground/20" />
          <Skeleton className="h-4 flex-1 bg-primary-foreground/20" />
          <Skeleton className="h-4 flex-1 bg-primary-foreground/20" />
          <Skeleton className="h-4 w-16 bg-primary-foreground/20" />
          <Skeleton className="h-4 w-24 bg-primary-foreground/20" />
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b p-4 last:border-0"
          >
            <Skeleton className="size-10 rounded" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
