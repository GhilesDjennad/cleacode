import { Skeleton } from "@/components/ui/skeleton";

export default function FicheBadgeLoading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <Skeleton className="aspect-square w-full rounded-2xl" />

        {/* Infos */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-40" />
          </div>

          <div className="flex gap-2">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-32 rounded-full" />
          </div>

          <Skeleton className="h-9 w-32" />

          <Skeleton className="h-px w-full" />

          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>

          <Skeleton className="h-px w-full" />

          <Skeleton className="h-24 w-full rounded-lg" />

          <div className="flex items-center gap-4">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-11 flex-1" />
          </div>
        </div>
      </div>
    </main>
  );
}
