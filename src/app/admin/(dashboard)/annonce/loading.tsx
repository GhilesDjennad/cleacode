import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAnnonceLoading() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>

      <div className="flex max-w-xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-5 w-9 rounded-full" />
          <Skeleton className="h-4 w-48" />
        </div>

        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-20 w-full" />
        </div>

        <Skeleton className="h-9 w-32" />
      </div>
    </div>
  );
}
