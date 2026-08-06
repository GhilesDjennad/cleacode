import { Skeleton } from "@/components/ui/skeleton";

export default function FicheCleFordLoading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="flex flex-col gap-6">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-9 w-32" />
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
