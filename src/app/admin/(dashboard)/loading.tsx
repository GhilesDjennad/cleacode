import { Skeleton } from "@/components/ui/skeleton";

export default function AdminIndexLoading() {
  return (
    <div className="p-6">
      <Skeleton className="mb-6 h-8 w-32" />

      {/* Sélecteur de période */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <Skeleton className="h-9 w-full sm:w-56" />
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-7 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
