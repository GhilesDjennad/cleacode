import { Skeleton } from "@/components/ui/skeleton";

// Même découpage que la page, aux mêmes hauteurs (mobile comme grand écran) :
// rien ne saute à l'arrivée des chiffres.
export default function ChargementAccueil() {
  return (
    <div className="@container/accueil flex flex-col gap-10 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement de l&apos;accueil…
      </p>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-2 h-9 w-80 max-w-full @lg/accueil:h-5" />
        </div>
        <Skeleton className="h-10 w-32 shrink-0" />
      </div>

      <div>
        <Skeleton className="h-7 w-28" />
        <div className="mt-4 grid gap-4 @2xl/accueil:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-48 rounded-xl" />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <Skeleton className="h-7 w-72 max-w-full" />
          <Skeleton className="h-7 w-40" />
        </div>
      </div>

      <div>
        <div className="flex flex-col gap-4 @xl/accueil:flex-row @xl/accueil:justify-between">
          <Skeleton className="h-7 w-24 @xl/accueil:mt-2" />
          <Skeleton className="h-12 w-full rounded-lg @xl/accueil:w-96" />
        </div>
        <Skeleton className="mt-3 h-10 w-md max-w-full @xl/accueil:h-5" />
        <div className="mt-4 grid gap-4 @xl/accueil:grid-cols-2 @4xl/accueil:grid-cols-3">
          <Skeleton className="h-92 rounded-xl @xl/accueil:col-span-2 @xl/accueil:h-80 @4xl/accueil:row-span-2 @4xl/accueil:h-82" />
          <Skeleton className="h-34 rounded-xl @4xl/accueil:h-auto" />
          <Skeleton className="h-34 rounded-xl @4xl/accueil:h-auto" />
          <Skeleton className="h-72 rounded-xl @md/accueil:h-44 @xl/accueil:col-span-2 @4xl/accueil:col-span-3" />
        </div>
      </div>
    </div>
  );
}
