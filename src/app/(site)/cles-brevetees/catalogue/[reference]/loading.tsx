import { Skeleton } from "@/components/ui/skeleton";

export default function FicheCleLoading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <Skeleton className="aspect-square w-full rounded-2xl" />

        {/* Infos + formulaire */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-3/4" />
          </div>

          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>

          <Skeleton className="h-9 w-32" />

          <Skeleton className="h-px w-full" />

          {/* Informations requises */}
          <div className="flex flex-col gap-4">
            <Skeleton className="h-4 w-40" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>

          <Skeleton className="h-px w-full" />

          {/* Carte de propriété */}
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-4 w-56" />
          </div>

          <Skeleton className="h-px w-full" />

          {/* Mini récapitulatif */}
          <Skeleton className="h-24 w-full rounded-lg" />

          {/* Quantité + Ajouter */}
          <div className="flex items-center gap-4">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-11 flex-1" />
          </div>
        </div>
      </div>
    </main>
  );
}
