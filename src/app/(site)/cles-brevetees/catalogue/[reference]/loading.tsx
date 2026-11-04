import { Skeleton } from "@/components/ui/skeleton";

export default function FicheCleLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 pb-28 sm:px-6 md:pb-16 lg:px-8">
      {/* Retour au catalogue, desktop uniquement */}
      <Skeleton className="mb-6 hidden h-5 w-36 md:block" />
      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <Skeleton className="aspect-square w-full self-start rounded-2xl lg:sticky lg:top-32" />

        {/* Infos + formulaire */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-3 w-24" />
          </div>

          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>

          <Skeleton className="h-9 w-40" />

          {/* Carte unifiée : numéro de clé + carte de propriété */}
          <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>

            <Skeleton className="h-px w-full" />

            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-4 w-56" />
            </div>
          </div>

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
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-4 backdrop-blur-md md:hidden">
        <Skeleton className="h-11 w-full" />
      </div>
    </main>
  );
}
