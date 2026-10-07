import { Skeleton } from "@/components/ui/skeleton";

export default function FicheCleFordLoading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Retour au catalogue, desktop uniquement */}
      <Skeleton className="mb-6 hidden h-5 w-36 md:block" />

      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <Skeleton className="aspect-square w-full self-start rounded-2xl lg:sticky lg:top-32" />

        {/* Infos */}
        <div className="flex flex-col gap-6">
          <Skeleton className="h-8 w-3/4" />

          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-48" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-7 w-16 rounded-full" />
              <Skeleton className="h-7 w-16 rounded-full" />
              <Skeleton className="h-7 w-20 rounded-full" />
            </div>
          </div>

          <Skeleton className="h-9 w-40" />

          <Skeleton className="h-px w-full" />

          {/* Mini récapitulatif */}
          <Skeleton className="h-24 w-full rounded-lg" />

          {/* Quantité + Ajouter, desktop uniquement */}
          <div className="hidden items-center gap-4 md:flex">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-11 flex-1" />
          </div>
        </div>
      </div>

      {/* Barre d'ajout au panier, mobile uniquement */}
      <div className="sticky bottom-0 z-40 -mx-4 mt-8 border-t bg-background/95 p-4 backdrop-blur-md sm:-mx-6 md:hidden lg:-mx-8">
        <Skeleton className="h-11 w-full" />
      </div>
    </main>
  );
}
