import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueLoading() {
  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Gestion du catalogue</h1>

      {/* Barre de filtres */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-9 w-45" />
        <Skeleton className="h-9 w-40" />
        <Skeleton className="ml-auto h-9 w-28" />
      </div>

      {/* Compteur */}
      <Skeleton className="mb-2 h-4 w-32" />

      {/* Tableau */}
      <div className="rounded-md border">
        <div className="flex items-center gap-4 border-b p-4">
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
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
