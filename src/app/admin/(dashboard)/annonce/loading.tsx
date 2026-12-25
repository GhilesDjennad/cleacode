import { Skeleton } from "@/components/ui/skeleton";

// Même découpage que la page, aux mêmes hauteurs
export default function ChargementAnnonce() {
  return (
    <div className="@container/annonce p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement de l&apos;annonce…
      </p>
      <div className="max-w-2xl">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="mt-1 h-15 w-full @md/annonce:h-10" />
      </div>
      <div className="mt-8 grid gap-6 @4xl/annonce:grid-cols-2 @4xl/annonce:items-start">
        <Skeleton className="h-140 rounded-xl @2xl/annonce:h-132 @4xl/annonce:h-140" />
        <Skeleton className="h-80 rounded-xl @lg/annonce:h-120" />
      </div>
    </div>
  );
}
