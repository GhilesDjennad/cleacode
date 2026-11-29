import { EnTeteCatalogueFord } from "@/components/admin/catalogue-ford/EnTeteCatalogueFord";
import { Skeleton } from "@/components/ui/skeleton";

// Même charpente que la page : le vrai titre, la recherche, puis les clés.
// Les lecteurs d'écran n'entendent que « Chargement du catalogue… ».
export default function AdminCatalogueFordLoading() {
  return (
    <div className="@container/catalogue flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <p role="status" className="sr-only">
        Chargement du catalogue…
      </p>

      {/* La place du bouton « Ajouter une clé », pour que le titre ne bouge pas */}
      <EnTeteCatalogueFord
        action={<Skeleton className="h-9 w-36 shrink-0" />}
      />

      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 @lg/catalogue:flex-row @lg/catalogue:items-center">
          <Skeleton className="h-10 w-full @lg/catalogue:w-96" />
          <Skeleton className="h-8 w-32 rounded-full" />
          <Skeleton className="h-4 w-14 @3xl/catalogue:ml-auto" />
        </div>

        {/* Large : le tableau */}
        <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @4xl/catalogue:block">
          <div className="flex h-10 items-center border-b bg-muted px-4">
            <Skeleton className="h-3 w-12 bg-foreground/10" />
          </div>
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 border-b px-4 py-3 last:border-0"
            >
              <div className="flex w-2/5 items-center gap-3 pr-3">
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3.5 w-40 max-w-full" />
                </div>
              </div>
              <div className="flex flex-1 gap-1.5 px-3">
                <Skeleton className="h-6 w-20 rounded-md" />
                <Skeleton className="h-6 w-24 rounded-md" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
              <Skeleton className="mr-13 h-4 w-16" />
            </div>
          ))}
        </div>

        {/* Étroit : les cartes */}
        <div className="flex flex-col gap-3 @4xl/catalogue:hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex gap-3 rounded-xl border bg-card p-3 shadow-xs"
            >
              <Skeleton className="size-14 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex justify-between gap-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-14" />
                </div>
                <Skeleton className="h-3.5 w-36 max-w-full" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-6 w-20 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
