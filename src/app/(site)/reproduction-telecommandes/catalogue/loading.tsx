import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueTelecommandesLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Skeleton className="mb-8 h-9 w-64" />

      <div className="flex items-end gap-3 rounded-lg border bg-muted/30 p-4">
        <Skeleton className="h-9 w-45" />
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-9 w-32" />
        <div className="ml-auto flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      <div className="mt-8 flex w-full flex-col gap-6">
        <Skeleton className="h-4 w-32" />

        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-0 rounded-xl border">
              <Skeleton className="aspect-4/3 w-full rounded-b-none" />
              <div className="flex flex-col gap-2 p-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="mt-2 h-5 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
