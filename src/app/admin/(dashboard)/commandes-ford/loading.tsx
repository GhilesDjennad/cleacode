import { Skeleton } from "@/components/ui/skeleton";

export default function CommandesFordLoading() {
  return (
    <div className="p-6">
      <Skeleton className="mb-6 h-8 w-56" />

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-32" />
      </div>

      <Skeleton className="mb-2 h-4 w-24" />

      <div className="rounded-md border">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b p-4 last:border-0"
          >
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
