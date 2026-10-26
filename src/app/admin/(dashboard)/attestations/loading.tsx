import { Skeleton } from "@/components/ui/skeleton";

export default function AttestationsLoading() {
  return (
    <div className="p-6">
      <Skeleton className="mb-6 h-8 w-64" />

      {/* Résultats + actions de page */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-4 w-24" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="mb-6 flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
        <Skeleton className="h-9 w-full sm:max-w-xs" />
      </div>

      {/* Vue mobile */}
      <div className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg border bg-card p-4"
          >
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      {/* Vue desktop */}
      <div className="hidden overflow-hidden rounded-md border bg-card md:block">
        <div className="flex items-center gap-4 border-b bg-primary p-4">
          <Skeleton className="h-4 flex-1 bg-primary-foreground/20" />
          <Skeleton className="h-4 w-32 bg-primary-foreground/20" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b p-4 last:border-0"
          >
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}
